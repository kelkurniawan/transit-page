import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { waLink } from "@/lib/whatsapp";
import {
  areaServed,
  getAllServices,
  servicePath,
  type ServiceContent,
} from "@/lib/services";
import Navbar from "./Navbar";
import Footer from "./Footer";
import WhatsAppFloat from "./WhatsAppFloat";
import MobileCTABar from "./MobileCTABar";
import WhatsAppIcon from "./icons/WhatsAppIcon";

const SITE_URL = "https://transitexpress.my.id";

/**
 * Menandai **tebal** di dalam satu baris bullet.
 *
 * Teks layanan disimpan sebagai string biasa di services.ts, bukan markdown,
 * jadi tidak melewati remark sama sekali. Hanya penanda tebal yang didukung —
 * sengaja, supaya tidak diam-diam berubah jadi renderer markdown setengah jadi.
 */
function renderBold(text: string, keyPrefix: string) {
  return text.split("**").map((chunk, i) =>
    i % 2 === 1 ? <strong key={`${keyPrefix}-${i}`}>{chunk}</strong> : chunk
  );
}

export default async function ServicePageView({
  locale,
  service,
}: {
  locale: string;
  service: ServiceContent;
}) {
  const t = await getTranslations({ locale, namespace: "Service" });
  const path = servicePath(locale, service.key)!;
  const url = `${SITE_URL}${locale === "id" ? "" : `/${locale}`}${path}`;
  const paths = Object.fromEntries(routing.locales.map((l) => [l, servicePath(l, service.key) ?? "/"]));
  const others = getAllServices(locale).filter((s) => s.key !== service.key);

  const serviceJsonLd = {
    "@context": "https://schema.org",
    "@type": "Service",
    name: service.serviceName,
    serviceType: service.serviceType,
    description: service.metaDescription,
    url,
    provider: {
      "@type": "MovingCompany",
      name: "Transit",
      legalName: "PT Transit Mega Raja",
      url: SITE_URL,
      email: "transitmegaraja@gmail.com",
    },
    areaServed: areaServed.map((name) => ({ "@type": "City", name })),
    availableChannel: {
      "@type": "ServiceChannel",
      serviceUrl: url,
      availableLanguage: ["id", "en"],
    },
  };

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: service.faq.map((f) => ({
      "@type": "Question",
      name: f.q,
      acceptedAnswer: { "@type": "Answer", text: f.a },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: t("breadcrumbHome"),
        item: `${SITE_URL}${locale === "id" ? "/" : `/${locale}`}`,
      },
      { "@type": "ListItem", position: 2, name: service.h1, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar paths={paths} />
      <main>
        <section className="service-hero">
          <div className="container">
            <nav className="service-crumbs" aria-label={t("breadcrumbLabel")}>
              <Link href="/">{t("breadcrumbHome")}</Link>
              <span aria-hidden="true">/</span>
              <span>{service.serviceName}</span>
            </nav>
            <h1>{service.h1}</h1>
            <p className="service-lead">{service.lead}</p>
            <a
              href={waLink(service.waPrefill)}
              className="btn btn-primary service-hero-cta"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              {t("ctaButton")}
            </a>
          </div>
        </section>

        <section className="service-body">
          <div className="container">
            {service.sections.map((sec, si) => (
              <div className="service-block" key={sec.heading}>
                <h2>{sec.heading}</h2>
                {sec.body?.map((p, pi) => (
                  <p key={`${si}-p${pi}`}>{p}</p>
                ))}
                {sec.bullets ? (
                  <ul className="service-list">
                    {sec.bullets.map((b, bi) => (
                      <li key={`${si}-b${bi}`}>{renderBold(b, `${si}-${bi}`)}</li>
                    ))}
                  </ul>
                ) : null}
              </div>
            ))}

            <div className="service-block">
              <h2>{t("faqHeading")}</h2>
              <dl className="service-faq">
                {service.faq.map((f) => (
                  <div key={f.q}>
                    <dt>{f.q}</dt>
                    <dd>{f.a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="service-cta">
              <h2>{service.ctaHeading}</h2>
              <p>{service.ctaBody}</p>
              <a
                href={waLink(service.waPrefill)}
                className="btn btn-primary"
                target="_blank"
                rel="noopener noreferrer"
              >
                <WhatsAppIcon />
                {t("ctaButton")}
              </a>
            </div>

            {others.length > 0 ? (
              <div className="service-block">
                <h2>{service.relatedHeading}</h2>
                <div className="service-related">
                  {others.map((o) => (
                    <Link
                      key={o.key}
                      href={servicePath(locale, o.key)!}
                      className="service-related-card"
                    >
                      <h3>{o.serviceName}</h3>
                      <p>{o.lead}</p>
                    </Link>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </section>
      </main>
      <Footer />
      <WhatsAppFloat />
      <MobileCTABar />
    </>
  );
}
