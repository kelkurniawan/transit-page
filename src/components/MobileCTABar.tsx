import { useTranslations } from "next-intl";
import { waLink } from "@/lib/whatsapp";

/** CTA permanen di bawah layar mobile. Disembunyikan di atas 768px lewat CSS. */
export default function MobileCTABar() {
  const t = useTranslations("Nav");
  const tWa = useTranslations("WhatsApp");

  return (
    <div className="mobile-cta-bar">
      <a
        href={waLink(tWa("prefill.mobileBar"))}
        className="btn btn-primary"
        target="_blank"
        rel="noopener noreferrer"
      >
        {t("quote")}
      </a>
    </div>
  );
}
