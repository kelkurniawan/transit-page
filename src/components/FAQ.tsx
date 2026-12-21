"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export default function FAQ() {
  const t = useTranslations("FAQ");
  const faqs = t.raw("items") as Array<{ q: string; a: string }>;
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  return (
    <section className="faq" id="faq">
      <h2>{t("title")}</h2>
      {faqs.map((faq, i) => {
        const open = openIndex === i;
        return (
          <div className="faq-item" key={faq.q}>
            <h3>
              <button
                type="button"
                aria-expanded={open}
                aria-controls={`faq-${i}`}
                onClick={() => setOpenIndex(open ? null : i)}
              >
                <span>{faq.q}</span>
                <svg width="20" height="20" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
                  <path d={open ? "M3 11h16" : "M3 11h16M11 3v16"} />
                </svg>
              </button>
            </h3>
            <p id={`faq-${i}`} hidden={!open}>{faq.a}</p>
          </div>
        );
      })}
    </section>
  );
}
