/** Isi formulir penawaran seperti yang diketik. Nama isiannya sama dengan nama di ERP. */
export const ISI_KOSONG = {
  kotaAsal: "", kotaTujuan: "",
  namaBarang: "", kemasan: "", koli: "", beratKg: "", tanggalSiap: "",
  caraMasuk: "dijemput", alamatJemput: "", caraSerah: "diantar", namaPenerima: "", alamatTujuan: "",
  caraBayar: "di_muka",
  sebagai: "pengirim", namaPerusahaan: "", namaKontak: "", email: "", wa: "",
};
export type Isi = typeof ISI_KOSONG;

/** "3000", "3.000", "3,000" dan "12,5" menjadi angka. Titik atau koma sebelum tepat tiga angka adalah pemisah ribuan. */
export function bacaAngka(teks: string): number | null {
  const t = teks.trim();
  if (/^[1-9]\d{0,2}(\.\d{3})+$|^[1-9]\d{0,2}(,\d{3})+$/.test(t)) return Number(t.replace(/[.,]/g, ""));
  return /^\d+([.,]\d{1,3})?$/.test(t) ? Number(t.replace(",", ".")) : null;
}

/** Tanggal hari ini di WIB, yyyy-mm-dd. */
export const hariIniWib = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Jakarta" }).format(new Date());

const WAJIB = ["kotaAsal", "kotaTujuan", "namaBarang", "kemasan", "namaPenerima", "namaPerusahaan", "namaKontak"] as const;

/** Isian yang salah, dengan kunci pesannya di `Quote.errors`. Batasnya sama dengan ERP, yang tetap memeriksa ulang. */
export function periksaIsi(f: Isi, hariIni: string): Partial<Record<keyof Isi, string>> {
  const salah: Partial<Record<keyof Isi, string>> = {};
  for (const n of WAJIB) if (!f[n].trim()) salah[n] = n;

  const koli = bacaAngka(f.koli);
  if (koli === null || !Number.isInteger(koli) || koli < 1 || koli > 99_999) salah.koli = "koli";
  const berat = bacaAngka(f.beratKg);
  if (berat === null || berat <= 0 || berat > 999_999) salah.beratKg = "beratKg";

  const batas = new Date(Date.parse(hariIni) + 365 * 86_400_000).toISOString().slice(0, 10);
  if (!f.tanggalSiap || f.tanggalSiap < hariIni || f.tanggalSiap > batas) salah.tanggalSiap = "tanggalSiap";

  if (f.caraMasuk === "dijemput" && !f.alamatJemput.trim()) salah.alamatJemput = "alamatJemput";
  if (f.caraSerah === "diantar" && !f.alamatTujuan.trim()) salah.alamatTujuan = "alamatTujuan";
  if (f.caraBayar === "di_gudang" && f.caraSerah !== "diambil") salah.caraBayar = "caraBayar";
  if (f.email.trim() && !/^\S+@\S+\.\S+$/.test(f.email.trim())) salah.email = "email";

  const wa = f.wa.replace(/[\s().+-]/g, "").replace(/^(62|0)/, "");
  if (!/^\d+$/.test(wa)) salah.wa = "wa";
  else if (wa.length < 8) salah.wa = "waPendek";
  else if (wa.length > 13) salah.wa = "wa";
  return salah;
}
