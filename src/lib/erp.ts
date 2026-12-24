import "server-only";
import { BENTUK } from "./bentukErp";

const BATAS_MS = 8_000;
const MAKS_ISI = 32 * 1024;

/**
 * Cek kiriman dan formulir hanya ada kalau kedua env terisi. Halaman statis membacanya saat build,
 * jadi setelah mengubah env di Vercel situs harus di-deploy ulang.
 */
export const erpAktif = () => Boolean(process.env.ERP_URL && process.env.ERP_KUNCI);

const jawab = (isi: unknown, status = 200) =>
  Response.json(isi, { status, headers: { "cache-control": "no-store" } });

/**
 * IP pengunjung. Vercel mengisi kedua header, dan mendokumentasikan bahwa `x-forwarded-for` dari pengunjung ditimpa. Untuk
 * `x-vercel-forwarded-for` hal itu tidak tertulis: uji sekali di Vercel. Di luar Vercel keduanya bisa dipalsukan.
 */
const ipPengunjung = (req: Request) =>
  (req.headers.get("x-vercel-forwarded-for") ?? req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim();

function dariSitusSendiri(req: Request): boolean {
  const asal = req.headers.get("origin") ?? "";
  return URL.canParse(asal) && new URL(asal).host === req.headers.get("host");
}

/** Isi permintaan, atau null kalau lewat batas. Dihitung sambil dibaca karena Content-Length boleh tidak ada. */
async function bacaIsi(req: Request): Promise<string | null> {
  const potongan: Uint8Array[] = [];
  let ukuran = 0;
  for await (const p of (req.body ?? []) as AsyncIterable<Uint8Array>) {
    ukuran += p.byteLength;
    if (ukuran > MAKS_ISI) return null;
    potongan.push(p);
  }
  return Buffer.concat(potongan).toString("utf8");
}

/**
 * Meneruskan satu panggilan browser ke ERP. Tanpa `isian` berarti GET; dengan `isian`, POST yang hanya
 * membawa nama-nama itu. Alamat ERP, kuncinya, kode laporan, dan pesan mentahnya tidak pernah ikut di jawaban.
 */
export async function teruskanKeErp(
  req: Request,
  jalur: "formulir" | "lacak" | "permintaan",
  isian?: readonly string[],
): Promise<Response> {
  if (!erpAktif()) return jawab({ kode: "TIDAK_ADA" }, 404);

  let body: string | undefined;
  if (isian) {
    if (!dariSitusSendiri(req)) return jawab({ kode: "ASAL_DITOLAK" }, 403);
    // Pengunjung yang putus di tengah kiriman dibaca sebagai isi kosong.
    const teks = await bacaIsi(req).catch(() => "");
    if (teks === null) return jawab({ kode: "ISI_TERLALU_BESAR" }, 413);
    let isi: Record<string, unknown> | null = null;
    try {
      isi = JSON.parse(teks);
    } catch {
      // null dijawab 400 di bawah
    }
    if (typeof isi !== "object" || isi === null) return jawab({ kode: "ISI_TIDAK_TERBACA" }, 400);
    body = JSON.stringify(
      Object.fromEntries(
        isian.filter((n) => typeof isi[n] === "string" || typeof isi[n] === "number").map((n) => [n, isi[n]]),
      ),
    );
  }

  try {
    const headers = new Headers({
      authorization: `Bearer ${process.env.ERP_KUNCI}`,
      "x-pengunjung-ip": ipPengunjung(req),
    });
    if (body) headers.set("content-type", "application/json");
    const kunci = req.headers.get("idempotency-key");
    if (kunci) headers.set("idempotency-key", kunci);

    const r = await fetch(new URL(`/api/v1/landing/${jalur}`, process.env.ERP_URL), {
      method: body ? "POST" : "GET",
      headers,
      body,
      cache: "no-store",
      redirect: "error",
      signal: AbortSignal.timeout(BATAS_MS),
    });
    const isi = await r.json();
    if (r.ok) {
      if (!BENTUK[jalur](isi)) throw new Error("bentuk jawaban salah");
      return jawab(isi);
    }

    // Kunci salah, rute ERP mati, atau ERP rusak: hanya terlihat di log Vercel.
    if (r.status === 401 || r.status >= 500 || isi.kode === "TIDAK_ADA") console.error("ERP", jalur, r.status, isi.kode);
    if (typeof isi.kode !== "string") throw new Error("jawaban tanpa kode");

    // Hanya nama isian formulir. Nama header internal seperti X-Pengunjung-IP tidak ikut.
    const salah = Object.entries(isi.isian ?? {}).filter(([n]) => n === "Idempotency-Key" || isian?.includes(n));
    // Lama menunggu dihitung dari jam ERP, karena jam di perangkat pengunjung bisa salah.
    const kini = Date.parse(r.headers.get("date") ?? "") || Date.now();
    const tunggu = Date.parse(isi.rincian?.sampai) - kini;
    return jawab(
      {
        kode: isi.kode,
        isian: salah.length > 0 ? Object.fromEntries(salah) : undefined,
        rincian: isi.rincian && { ...isi.rincian, tunggu: tunggu > 0 ? tunggu : undefined },
      },
      r.status,
    );
  } catch (e) {
    console.error("ERP", jalur, "tidak terjangkau:", e instanceof Error ? e.name : "");
    return jawab({ kode: "ERP_TIDAK_TERJANGKAU" }, 503);
  }
}
