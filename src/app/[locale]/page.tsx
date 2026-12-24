import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Track from "@/components/Track";
import About from "@/components/About";
import Services from "@/components/Services";
import Process from "@/components/Process";
import Pools from "@/components/Pools";
import FAQ from "@/components/FAQ";
import Footer from "@/components/Footer";
import MobileCTABar from "@/components/MobileCTABar";
import { erpAktif } from "@/lib/erp";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Meta" });

  return {
    title: t("home.title"),
    description: t("home.description"),
  };
}

export default async function Home({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations({ locale, namespace: "FAQ" });
  const faqItems = t.raw("items") as Array<{ q: string; a: string }>;

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqItems.map((item) => ({
      "@type": "Question",
      name: item.q,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.a,
      },
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <Navbar />
      <main>
        <Hero />
        {erpAktif() ? <Track heading="h2" /> : null}
        <About />
        <Services />
        <Process />
        <Pools />
        <FAQ />
      </main>
      <Footer />
      <MobileCTABar />
    </>
  );
}
