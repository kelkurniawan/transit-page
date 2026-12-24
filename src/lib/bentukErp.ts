type Isi = Record<string, unknown>;

const teks = (...v: unknown[]) => v.every((x) => typeof x === "string");
const objek = (v: unknown): v is Isi => typeof v === "object" && v !== null;
const daftar = (v: unknown, sah: (x: unknown) => boolean) => Array.isArray(v) && v.every(sah);

/**
 * Bentuk jawaban 200 dari ERP yang boleh sampai ke browser, per rute. Bentuk lain diperlakukan seperti ERP yang mati:
 * halaman tidak boleh rusak, dan `tautan` tidak boleh menjadi skrip, walaupun ERP-nya yang salah.
 */
export const BENTUK: Record<"formulir" | "lacak" | "permintaan", (d: unknown) => boolean> = {
  formulir: (d) =>
    objek(d) &&
    teks(d.siteKey) &&
    daftar(d.kemasan, (k) => teks(k)) &&
    daftar(d.wilayah, (w) => objek(w) && teks(w.nilai) && (w.gudang === "JKT" || w.gudang === "BDG")),
  lacak: (d) =>
    objek(d) &&
    teks(d.nomor, d.asal, d.tujuan, d.caraMasuk, d.keadaan) &&
    typeof d.koli === "number" &&
    typeof d.dibatalkan === "boolean" &&
    typeof d.pengganti === "boolean" &&
    daftar(
      d.tahap,
      (t) =>
        objek(t) &&
        teks(t.kunci) &&
        ["sudah", "sekarang", "belum"].includes(t.state as string) &&
        (t.waktu === null || (typeof t.waktu === "string" && !Number.isNaN(Date.parse(t.waktu)))),
    ),
  permintaan: (d) =>
    objek(d) && teks(d.nomor) && typeof d.tautan === "string" && URL.canParse(d.tautan) && /^https?:$/.test(new URL(d.tautan).protocol),
};
