import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import { erpAktif } from "./erp";
import { JALUR, type Bahasa } from "./jalur";

/** Metadata halaman cek kiriman dan formulir, dengan hreflang ke pasangannya. */
export async function metaErp(locale: Bahasa, halaman: keyof typeof JALUR): Promise<Metadata> {
  if (!erpAktif()) return {};
  const t = await getTranslations({ locale, namespace: `Meta.${halaman}` });
  const id = JALUR[halaman].id;
  const en = `/en${JALUR[halaman].en}`;
  const url = locale === "id" ? id : en;

  return {
    title: t("title"),
    description: t("description"),
    alternates: { canonical: url, languages: { id, en, "x-default": id } },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url,
      siteName: "Transit",
      locale: locale === "id" ? "id_ID" : "en_US",
      type: "website",
      images: [{ url: `/images/og-${locale}.jpg`, width: 1200, height: 630 }],
    },
  };
}
