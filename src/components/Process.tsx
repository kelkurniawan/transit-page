import Image from "next/image";
import { useTranslations } from "next-intl";

export default function Process() {
  const t = useTranslations("Process");
  const steps = t.raw("steps") as Array<{ title: string; desc: string }>;

  return (
    <section className="process" id="proses">
      <div className="process-photo">
        <Image
          src="/images/proses-muat.jpg"
          width={2000}
          height={1333}
          sizes="(max-width: 768px) 100vw, 75vw"
          alt={t("imageAlt")}
        />
      </div>
      <div className="process-text">
        <h2>{t("title")}</h2>
        <ol>
          {steps.map((step) => (
            <li key={step.title}>
              <h3>{step.title}</h3>
              <p>{step.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
