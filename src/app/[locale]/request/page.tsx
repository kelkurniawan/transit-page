import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import QuotePageView from "@/components/QuotePageView";
import { erpAktif } from "@/lib/erp";
import { metaErp } from "@/lib/metaErp";

/** Hanya sah untuk locale ini, seperti /layanan dan /services. Lihat src/lib/jalur.ts. */
const LOCALE = "en";

export const generateMetadata = () => metaErp(LOCALE, "permintaan");

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== LOCALE || !erpAktif()) notFound();

  setRequestLocale(locale);
  return <QuotePageView />;
}
