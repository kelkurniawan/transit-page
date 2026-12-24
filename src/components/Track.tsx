"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { trackEvent } from "@/lib/analytics";
import { panggilErp, type GalatErp } from "@/lib/erpKlien";
import { waLink } from "@/lib/whatsapp";
import Field from "./Field";
import WhatsAppIcon from "./icons/WhatsAppIcon";

type Shipment = {
  nomor: string;
  koli: number;
  asal: string;
  tujuan: string;
  caraMasuk: string;
  keadaan: string;
  dibatalkan: boolean;
  pengganti: boolean;
  tahap: { kunci: string; state: "sudah" | "sekarang" | "belum"; waktu: string | null }[];
};

const STAGE_CLASS = { sudah: "done", sekarang: "current", belum: undefined };

export default function Track({ heading: Heading }: { heading: "h1" | "h2" }) {
  const t = useTranslations("Track");
  const tWa = useTranslations("WhatsApp.prefill");
  const format = useFormatter();
  const locale = useLocale();
  const [nomor, setNomor] = useState("");
  const [kode, setKode] = useState("");
  const [checked, setChecked] = useState(false);
  const [busy, setBusy] = useState(false);
  const [galat, setGalat] = useState<GalatErp | null>(null);
  const [data, setData] = useState<Shipment | null>(null);
  const panel = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);

  const wrong = galat?.kode === "LACAK_SALAH";
  const limited = galat?.kode === "LACAK_DIBATASI" || galat?.kode === "TERLALU_SERING";
  // Tombol hanya mati kalau diketahui sampai kapan. TERLALU_SERING lewat sendiri dalam semenit.
  const wait = limited ? galat.rincian?.tunggu : undefined;
  const down = galat && !wrong && !limited;
  const Title = Heading === "h1" ? "h2" : "h3";

  // Di HP hasilnya ada di bawah tombol, jadi digulir sampai terlihat.
  useEffect(() => {
    if (!data) return;
    title.current?.focus({ preventScroll: true });
    panel.current?.scrollIntoView({ block: "nearest" });
  }, [data]);

  // Tombolnya menyala lagi begitu batasnya lewat.
  useEffect(() => {
    if (!wait) return;
    const timer = setTimeout(() => setGalat(null), wait);
    return () => clearTimeout(timer);
  }, [galat, wait]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (busy || wait) return;
    setChecked(true);
    const kosong = !nomor.trim() ? "nomor" : !kode.trim() ? "kode" : null;
    if (kosong) {
      setGalat(null);
      document.getElementById(kosong)?.focus();
      return;
    }
    setBusy(true);
    const h = await panggilErp<Shipment>("lacak", JSON.stringify({ nomor: nomor.trim(), kode: kode.trim() }));
    setBusy(false);
    setData(h.data ?? null);
    setGalat(h.galat ?? null);
    trackEvent("shipment_check", { result: h.galat?.kode ?? "found" });
    if (h.galat?.kode === "LACAK_SALAH") document.getElementById("kode")?.focus();
    if (h.galat?.kode === "LACAK_DIBATASI") {
      setKode("");
      setChecked(false);
    }
  }

  const waktu = (iso: string) => {
    const d = new Date(iso);
    const timeZone = "Asia/Jakarta";
    return `${format.dateTime(d, { day: "numeric", month: "long", timeZone })}, ${format.dateTime(d, { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone })}`;
  };
  // ERP bisa lebih baru dari situs ini. Kunci yang belum dikenal tetap tampil sebagai kalimat.
  const label = (group: "status" | "stages", key: string, values: Record<string, string>) =>
    t(t.has(`${group}.${key}`) ? `${group}.${key}` : `${group}.unknown`, values);
  const jam = galat?.rincian?.jam ?? "";
  const ask = (href: string, label: string, className = "text-link") => (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon />
      <span>{label}</span>
    </a>
  );

  return (
    <section className="track" id="cek">
      <div className="container">
        <div>
          <Heading className="track-title">{t("title")}</Heading>
          <p className="track-intro">{t("intro")}</p>
          <form onSubmit={submit} noValidate>
            <Field
              name="nomor"
              label={t("number")}
              value={nomor}
              onChange={(e) => { setNomor(e.target.value); if (wrong) setGalat(null); }}
              error={checked && !nomor.trim() ? t("numberEmpty") : undefined}
              maxLength={40}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            <Field
              name="kode"
              label={t("code")}
              hint={t("codeHint")}
              value={kode}
              onChange={(e) => { setKode(e.target.value); if (wrong) setGalat(null); }}
              error={wrong ? t("wrong") : checked && !kode.trim() ? t("codeEmpty") : undefined}
              maxLength={20}
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
            />
            <button type="submit" className="btn btn-primary btn-form" aria-disabled={busy || !!wait}>
              {busy ? <span className="spinner" aria-hidden="true" /> : null}
              {t(busy ? "busy" : down ? "retry" : "submit")}
            </button>
          </form>
          <div role="alert">
            {limited ? (
              <div className="notice notice-error">
                <p className="notice-title">{t("limitedTitle")}</p>
                <p>{t("limitedBody", { time: locale === "en" ? jam.replace(".", ":") : jam })}</p>
                {ask(waLink(tWa("trackPhoto")), t("limitedLink"))}
              </div>
            ) : null}
            {down ? (
              <div className="notice">
                <p className="notice-title">{t("downTitle")}</p>
                <p>{t("downBody")}</p>
                {ask(waLink(tWa("track", { number: nomor.trim() })), t("ask"), "btn btn-primary btn-form")}
              </div>
            ) : null}
          </div>
        </div>

        <div className="panel" ref={panel}>
          {data ? (
            <>
              <p className="muted">{data.nomor}</p>
              <Title ref={title} tabIndex={-1}>{label("status", data.keadaan, { from: data.asal, to: data.tujuan })}</Title>
              <p className="track-route">{t("summary", { from: data.asal, to: data.tujuan, count: data.koli })}</p>
              {data.pengganti ? <p className="track-note">{t("replaced")}</p> : null}
              {data.dibatalkan ? <p className="track-note">{t("cancelled")}</p> : null}
              {data.tahap.length > 0 ? (
                <>
                  <ol className="stages">
                    {data.tahap.map(({ kunci, state, waktu: w }) => (
                      <li key={kunci} className={STAGE_CLASS[state]} aria-current={state === "sekarang" ? "step" : undefined}>
                        <strong>{label("stages", kunci, { from: data.asal, to: data.tujuan, state, entry: data.caraMasuk })}</strong>
                        {w ? <span>{kunci === "berangkat" && state === "sekarang" ? t("departed", { time: waktu(w) }) : waktu(w)}</span> : null}
                        {state === "belum" ? <span className="sr-only">{t("pending")}</span> : null}
                      </li>
                    ))}
                  </ol>
                  <p className="track-note">{t("note")}</p>
                </>
              ) : null}
              {ask(waLink(tWa("track", { number: data.nomor })), t("ask"))}
            </>
          ) : (
            <>
              <Title>{t("idleTitle")}</Title>
              <p className="track-note">{t("note")}</p>
              {ask(waLink(tWa("trackIdle")), t("ask"))}
            </>
          )}
        </div>
      </div>
    </section>
  );
}
