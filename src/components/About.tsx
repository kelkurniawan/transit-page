import { useTranslations } from "next-intl";

export default function About() {
  const t = useTranslations("About");

  return (
    <section className="about" id="tentang">
      <div className="container">
        <p>{t("text")}</p>
      </div>
    </section>
  );
}
