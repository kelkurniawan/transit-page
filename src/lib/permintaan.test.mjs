// Jalankan: node --test src/lib/permintaan.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { bacaAngka, ISI_KOSONG, periksaIsi } from "./permintaan.ts";

test("bacaAngka membaca tulisan Indonesia dan Inggris", () => {
  for (const [teks, angka] of [["3000", 3000], ["3.000", 3000], ["3,000", 3000], ["1.250.000", 1250000], ["12,5", 12.5], ["12.5", 12.5], ["0.500", 0.5], ["3 ton", null], ["", null], ["-5", null], ["1.2,3", null]])
    assert.equal(bacaAngka(teks), angka, teks);
});

const LENGKAP = {
  ...ISI_KOSONG, kotaAsal: "Bekasi", kotaTujuan: "Kota Bandung", namaBarang: "Minuman", kemasan: "Palet", koli: "20", beratKg: "3.000", tanggalSiap: "2026-12-28",
  alamatJemput: "Jl. A", namaPenerima: "CV B", alamatTujuan: "Jl. C", namaPerusahaan: "PT D", namaKontak: "E", wa: "0812 0000 0000",
};
const salah = (ubah) => periksaIsi({ ...LENGKAP, ...ubah }, "2026-12-25");

test("periksaIsi", () => {
  assert.deepEqual(salah({}), {});
  assert.deepEqual(salah({ wa: "0812 0000" }), { wa: "waPendek" });
  assert.deepEqual(salah({ wa: "+62 812-0000-0000" }), {});
  assert.deepEqual(salah({ wa: "abc" }), { wa: "wa" });
  assert.deepEqual(salah({ koli: "2,5", beratKg: "3 ton" }), { koli: "koli", beratKg: "beratKg" });
  assert.deepEqual(salah({ tanggalSiap: "2026-12-24" }), { tanggalSiap: "tanggalSiap" });
  assert.deepEqual(salah({ tanggalSiap: "2028-01-01" }), { tanggalSiap: "tanggalSiap" });
  assert.deepEqual(salah({ caraBayar: "di_gudang" }), { caraBayar: "caraBayar" });
  assert.deepEqual(salah({ caraBayar: "di_gudang", caraSerah: "diambil", alamatTujuan: "" }), {});
  assert.deepEqual(salah({ caraMasuk: "diantar_sendiri", alamatJemput: "", email: "rudi@" }), { email: "email" });
});
