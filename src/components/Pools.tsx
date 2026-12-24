import Image from "next/image";
import { useTranslations } from "next-intl";

const POOLS = [
  {
    key: "jakarta",
    src: "/images/kota-jakarta.jpg",
    width: 2000,
    height: 1125,
    map: "https://www.google.com/maps?cid=7213026111403762655",
  },
  {
    key: "bandung",
    src: "/images/kota-bandung.jpg",
    width: 1260,
    height: 840,
    map: "https://maps.app.goo.gl/iWfVQZmWnhBN67Ka7",
  },
] as const;

export default function Pools() {
  const t = useTranslations("Pools");

  return (
    <section className="pools" id="kontak">
      <div className="container">
        <h2>{t("title")}</h2>
        {/* id="rute" dipertahankan untuk tautan lama ke /#rute */}
        <div className="pools-grid" id="rute">
          {POOLS.map(({ key, src, width, height, map }) => (
            <div key={key}>
              <Image
                src={src}
                width={width}
                height={height}
                sizes="(max-width: 768px) 100vw, 620px"
                alt={t(`${key}.imageAlt`)}
                className={`pool-photo pool-photo-${key}`}
              />
              <h3>{t(`${key}.name`)}</h3>
              <p>{t(`${key}.address`)}</p>
              <p className="pool-area">{t(`${key}.area`)}</p>
              <a href={map} target="_blank" rel="noopener noreferrer">
                {t(`${key}.map`)}
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
