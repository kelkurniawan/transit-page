// Jalankan: node --test src/lib/bentukErp.test.mjs
import assert from "node:assert/strict";
import test from "node:test";
import { BENTUK } from "./bentukErp.ts";

const LACAK = {
  nomor: "SJ-JKT-000231", koli: 51, asal: "Jakarta", tujuan: "Bandung", caraMasuk: "dijemput", keadaan: "dijemput", dibatalkan: false, pengganti: false,
  tahap: [{ kunci: "terbit", state: "sudah", waktu: "2026-12-21T01:12:00.000Z" }, { kunci: "baru", state: "belum", waktu: null }],
};

test("lacak", () => {
  assert.ok(BENTUK.lacak(LACAK));
  assert.ok(BENTUK.lacak({ ...LACAK, keadaan: "keadaan_baru", tahap: [] }));
  for (const salah of [null, {}, [], { ...LACAK, tahap: null }, { ...LACAK, koli: "51" }, { ...LACAK, tahap: [null] }, { ...LACAK, tahap: [{ kunci: "terbit", state: "x", waktu: null }] }, { ...LACAK, tahap: [{ kunci: "terbit", state: "sudah", waktu: "kemarin" }] }])
    assert.equal(BENTUK.lacak(salah), false, JSON.stringify(salah));
});

test("permintaan hanya menerima tautan http dan https", () => {
  for (const [tautan, sah] of [["https://erp.example.com/permintaan-saya/x", true], ["http://127.0.0.1:4195/p/x", true], ["javascript:alert(1)", false], ["data:text/html,x", false], ["/relatif", false], [null, false]])
    assert.equal(BENTUK.permintaan({ nomor: "REQ-000043", waktu: "", tautan }), sah, String(tautan));
});

test("formulir", () => {
  const isi = { wilayah: [{ nilai: "Bekasi", gudang: "JKT" }], kemasan: ["Palet"], siteKey: "x" };
  assert.ok(BENTUK.formulir(isi));
  for (const salah of [{}, { ...isi, siteKey: undefined }, { ...isi, kemasan: "Palet" }, { ...isi, wilayah: [{ nilai: "Bekasi", gudang: "SBY" }] }]) assert.equal(BENTUK.formulir(salah), false);
});
