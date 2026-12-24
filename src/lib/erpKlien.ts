/** Galat dari rute /api/erp/*. `kode` menentukan teks yang tampil, teksnya sendiri ada di messages. */
export type GalatErp = {
  kode: string;
  isian?: Record<string, string>;
  /** `tunggu`: milidetik sampai batasnya lewat, dihitung di server. */
  rincian?: { jam?: string; tunggu?: number };
};

type Hasil<T> = { data: T; galat?: undefined } | { data?: undefined; galat: GalatErp };

/** Memanggil rute server situs ini dari browser. Internet putus dibaca sama dengan ERP yang mati. */
export async function panggilErp<T>(
  jalur: "formulir" | "lacak" | "permintaan",
  body?: string,
  kunci?: string,
): Promise<Hasil<T>> {
  try {
    const r = await fetch(`/api/erp/${jalur}`, {
      method: body ? "POST" : "GET",
      headers: { "content-type": "application/json", ...(kunci && { "idempotency-key": kunci }) },
      body,
    });
    const isi = await r.json();
    return r.ok ? { data: isi } : { galat: isi };
  } catch {
    return { galat: { kode: "ERP_TIDAK_TERJANGKAU" } };
  }
}
