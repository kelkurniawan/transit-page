import Image from "next/image";
import { useTranslations } from "next-intl";

const SERVICES = [
  { key: "regular", src: "/images/layanan-reguler.jpg", height: 1333, sizes: "(max-width: 768px) 100vw, 850px" },
  { key: "express", src: "/images/layanan-ekspres.jpg", height: 1168, sizes: "(max-width: 768px) 100vw, 690px" },
  { key: "industrial", src: "/images/layanan-industri.jpg", height: 1333, sizes: "(max-width: 768px) 100vw, 840px" },
] as const;

export default function Services() {
  const t = useTranslations("Services");

  return (
    <section className="services" id="layanan">
      {SERVICES.map(({ key, src, height, sizes }) => (
        <article className={`service service-${key}`} key={key}>
          <Image src={src} width={2000} height={height} sizes={sizes} alt={t(`${key}.imageAlt`)} />
          <div className="service-text">
            <h2>{t(`${key}.title`)}</h2>
            <p className="service-time">{t(`${key}.time`)}</p>
            <p>{t(`${key}.desc`)}</p>
          </div>
        </article>
      ))}
    </section>
  );
}
