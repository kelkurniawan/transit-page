import Image from "next/image";
import { useTranslations } from "next-intl";
import { waLink } from "@/lib/whatsapp";

export default function Hero() {
  const t = useTranslations("Hero");
  const tNav = useTranslations("Nav");
  const tWa = useTranslations("WhatsApp");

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
        <a
          href={waLink(tWa("prefill.hero"))}
          className="btn btn-primary btn-lg hero-cta"
          target="_blank"
          rel="noopener noreferrer"
        >
          {tNav("quote")}
        </a>
      </div>
    </section>
  );
}
