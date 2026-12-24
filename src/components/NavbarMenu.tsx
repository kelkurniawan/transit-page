"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { JALUR, type Bahasa } from "@/lib/jalur";
import LogoIcon from "./icons/LogoIcon";
import LanguageSwitcher from "./LanguageSwitcher";

const LINKS = [
  { href: "/#layanan", key: "services" },
  { href: "/#proses", key: "process" },
  { href: "/#kontak", key: "pools" },
  { href: "/#faq", key: "faq" },
  { href: "/blog", key: "blog" },
] as const;

export default function NavbarMenu({
  paths,
  track,
}: {
  /** Forwarded to LanguageSwitcher. See its doc comment for details. */
  paths?: Record<string, string>;
  /** Tautan Cek kiriman hanya ada kalau ERP tersambung. */
  track: boolean;
}) {
  const t = useTranslations("Nav");
  const trackHref = JALUR.lacak[useLocale() as Bahasa];
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMenuOpen(false);
      menuButton.current?.focus();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  const poolsAt = LINKS.findIndex((link) => link.key === "pools");
  const links = track
    ? [...LINKS.slice(0, poolsAt), { href: trackHref, key: "track" } as const, ...LINKS.slice(poolsAt)]
    : LINKS;

  return (
    <header className="navbar">
      <div className="container">
        <Link href="/" className="logo" aria-label={t("home")}>
          <LogoIcon className="logo-icon" />
          Transit
        </Link>
        <nav className="nav-links" aria-label={t("main")}>
          {links.map(({ href, key }) => (
            <Link href={href} key={key} aria-current={href === pathname ? "page" : undefined}>{t(key)}</Link>
          ))}
        </nav>
        <div className="nav-right">
          <LanguageSwitcher paths={paths} />
          <button
            ref={menuButton}
            type="button"
            className="menu-button"
            aria-label={t(menuOpen ? "closeMenu" : "openMenu")}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            <svg width="24" height="24" viewBox="0 0 26 26" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
              <path d={menuOpen ? "M4 4l18 18M22 4L4 22" : "M2 8h22M2 18h22"} />
            </svg>
          </button>
        </div>
      </div>
      {menuOpen ? (
        <nav id="mobile-menu" className="mobile-menu" aria-label={t("main")}>
          {links.map(({ href, key }) => (
            <Link href={href} key={key} aria-current={href === pathname ? "page" : undefined} onClick={() => setMenuOpen(false)}>{t(key)}</Link>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
