import { teruskanKeErp } from "@/lib/erp";

const ISIAN = [
  "sebagai", "namaPerusahaan", "namaKontak", "wa", "email",
  "kotaAsal", "alamatJemput", "namaPenerima", "kotaTujuan", "alamatTujuan",
  "caraMasuk", "caraSerah", "caraBayar",
  "namaBarang", "kemasan", "koli", "beratKg", "tanggalSiap", "tokenBot",
];

export const POST = (req: Request) => teruskanKeErp(req, "permintaan", ISIAN);
