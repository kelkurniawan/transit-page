import Image from "next/image";
import { useTranslations } from "next-intl";
import { erpAktif } from "@/lib/erp";
import QuoteLink from "./QuoteLink";

export default function Hero() {
  const t = useTranslations("Hero");
  const tNav = useTranslations("Nav");

  return (
    <section className="hero" id="hero">
      {/* Tinggi hero tetap di layar sempit, jadi foto 3:2 dirender selebar 960px di sana. */}
      <Image
        src="/images/hero-tol.jpg"
        width={2400}
        height={1600}
        sizes="(max-width: 960px) 960px, 100vw"
        loading="eager"
        fetchPriority="high"
        alt={t("imageAlt")}
        className="hero-photo"
      />
      <div className="hero-content">
        <h1>{t("title")}</h1>
        <p>{t("subtitle")}</p>
        <div className="hero-actions">
          <QuoteLink prefill="hero" className="btn btn-primary btn-lg hero-cta" />
          {erpAktif() ? <a href="#cek" className="text-link">{tNav("track")}</a> : null}
        </div>
      </div>
    </section>
  );
}
