import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import TrackPageView from "@/components/TrackPageView";
import { erpAktif } from "@/lib/erp";
import { metaErp } from "@/lib/metaErp";

/** Hanya sah untuk locale ini, seperti /layanan dan /services. Lihat src/lib/jalur.ts. */
const LOCALE = "id";

export const generateMetadata = () => metaErp(LOCALE, "lacak");

export default async function Page({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (locale !== LOCALE || !erpAktif()) notFound();

  setRequestLocale(locale);
  return <TrackPageView />;
}
