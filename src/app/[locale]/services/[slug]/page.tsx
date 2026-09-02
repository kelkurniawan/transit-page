import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import ServicePageView from "@/components/ServicePageView";
import { getAllServices, getService, serviceHref } from "@/lib/services";

/**
 * Route ini SENGAJA hanya meng-generate locale "en".
 *
 * Segmen pertama URL berbeda per bahasa (/layanan untuk ID, /services untuk EN)
 * tanpa harus mendaftarkan `pathnames` next-intl untuk seluruh aplikasi —
 * lihat catatan di src/lib/services.ts. Konsekuensinya /services hanya sah pada
 * locale ini; kombinasi lain jatuh ke notFound() lewat generateStaticParams.
 */
const LOCALE: string = "en";

export function generateStaticParams() {
  return getAllServices(LOCALE).map((s) => ({ locale: LOCALE, slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getService(locale, slug);
  if (!service || locale !== LOCALE) return {};

  const canonical = serviceHref(locale, service.key)!;
  const languages: Record<string, string> = {};
  for (const l of ["id", "en"]) {
    const href = serviceHref(l, service.key);
    if (href) languages[l] = href;
  }
  if (languages.id) languages["x-default"] = languages.id;

  return {
    title: service.metaTitle,
    description: service.metaDescription,
    alternates: { canonical, languages },
    openGraph: {
      title: service.metaTitle,
      description: service.metaDescription,
      url: canonical,
      siteName: "Transit",
      locale: locale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: [{ url: "/images/og-image.jpg", width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: service.metaTitle,
      description: service.metaDescription,
      images: ["/images/og-image.jpg"],
    },
  };
}

export default async function ServiceRoute({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  if (locale !== LOCALE) notFound();

  const service = getService(locale, slug);
  if (!service) notFound();

  setRequestLocale(locale);
  return <ServicePageView locale={locale} service={service} />;
}
