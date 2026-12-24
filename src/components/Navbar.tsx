import { erpAktif } from "@/lib/erp";
import NavbarMenu from "./NavbarMenu";

export default function Navbar({
  paths,
}: {
  /** Forwarded to LanguageSwitcher. See its doc comment for details. */
  paths?: Record<string, string>;
}) {
  return <NavbarMenu paths={paths} track={erpAktif()} />;
}
