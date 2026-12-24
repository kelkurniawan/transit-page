import { teruskanKeErp } from "@/lib/erp";

export const POST = (req: Request) => teruskanKeErp(req, "lacak", ["nomor", "kode"]);
