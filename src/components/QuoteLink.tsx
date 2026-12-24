import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { erpAktif } from "@/lib/erp";
import { JALUR, type Bahasa } from "@/lib/jalur";
import { waLink } from "@/lib/whatsapp";

/** Tombol "Minta penawaran": membuka formulir kalau ERP tersambung, kalau tidak membuka WhatsApp. */
export default function QuoteLink({
  prefill,
  className,
}: {
  prefill: "hero" | "cta" | "mobileBar";
  className: string;
}) {
  const t = useTranslations("Nav");
  const tWa = useTranslations("WhatsApp");
  const locale = useLocale() as Bahasa;

  // prefetch mati: beranda tidak ikut mengunduh formulir.
  if (erpAktif())
    return (
      <Link href={JALUR.permintaan[locale]} prefetch={false} className={className}>
        {t("quote")}
      </Link>
    );

  return (
    <a href={waLink(tWa(`prefill.${prefill}`))} className={className} target="_blank" rel="noopener noreferrer">
      {t("quote")}
    </a>
  );
}
