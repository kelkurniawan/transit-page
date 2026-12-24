"use client";

import { useEffect, useRef, useState, type ChangeEvent, type FormEvent, type ReactNode } from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import { trackEvent } from "@/lib/analytics";
import { panggilErp } from "@/lib/erpKlien";
import { bacaAngka, hariIniWib, ISI_KOSONG, periksaIsi, type Isi } from "@/lib/permintaan";
import { waLink } from "@/lib/whatsapp";
import Field, { FieldError } from "./Field";
import Turnstile from "./Turnstile";
import WhatsAppIcon from "./icons/WhatsAppIcon";

type Options = { wilayah: { nilai: string; gudang: "JKT" | "BDG" }[]; kemasan: string[]; siteKey: string };
type Sent = { nomor: string; tautan: string };
type Name = keyof Isi;
type Step = "form" | "review" | "sent";

const SIMPANAN = "permintaan-isian";
/** Isian yang galatnya tidak berlaku lagi setelah pilihan ini berubah. */
const TERKAIT: Partial<Record<Name, Name[]>> = {
  caraMasuk: ["alamatJemput"],
  caraSerah: ["alamatTujuan", "caraBayar"],
  sebagai: ["namaPerusahaan", "namaPenerima"],
};
const HUB = { JKT: "Jakarta", BDG: "Bandung" };
/** Hasilnya belum pasti: ERP mungkin sudah menyimpan, hanya jawabannya yang tidak sampai. */
const BELUM_PASTI = ["ERP_TIDAK_TERJANGKAU", "SERVER_DIAM", "SERVER_GALAT", "PERAWATAN", "PERMINTAAN_GAGAL"];

export default function QuoteForm() {
  const t = useTranslations("Quote");
  const tWa = useTranslations("WhatsApp.prefill");
  const format = useFormatter();
  const locale = useLocale();

  const [f, setF] = useState<Isi>(ISI_KOSONG);
  const [options, setOptions] = useState<Options | "loading" | "failed">("loading");
  const [errors, setErrors] = useState<Partial<Record<Name, string>>>({});
  // `focus`: id yang difokuskan setelah pindah layar, supaya pembaca layar dan papan ketik ikut pindah.
  const [screen, setScreen] = useState<{ step: Step; focus?: string }>({ step: "form" });
  const [token, setToken] = useState<string | null>(null);
  const [checkFailed, setCheckFailed] = useState(false);
  const [checkRound, setCheckRound] = useState(0);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ key: "down" | "limited" | "bot" | "duplicate"; time?: string } | null>(null);
  const [sent, setSent] = useState<Sent | null>(null);
  const [copied, setCopied] = useState<"copied" | "copyFailed" | null>(null);
  const [restored, setRestored] = useState(false);
  /** Satu kunci per pengisian, supaya kirim ulang tidak membuat permintaan kedua. */
  const key = useRef("");
  /**
   * Kiriman yang hasilnya belum pasti: `body` yang dikirim dan isian asalnya. ERP mengenali kiriman ulang dari kunci dan
   * isi yang sama persis, termasuk tokennya, jadi selama isiannya tidak berubah `body` itu yang dikirim lagi.
   */
  const pending = useRef<{ body: string; from: string } | null>(null);
  const linkInput = useRef<HTMLInputElement>(null);

  const { step } = screen;
  const loaded = typeof options === "object" ? options : null;
  const resend = () => (pending.current?.from === JSON.stringify(f) ? pending.current.body : null);

  async function load() {
    setOptions("loading");
    const h = await panggilErp<Options>("formulir");
    setOptions(h.data ?? "failed");
  }

  /** Tanpa argumen: isian, kunci, dan kiriman yang belum pasti. Dengan `done`: hanya hasilnya, isiannya dibuang. */
  function save(done?: Sent) {
    try {
      sessionStorage.setItem(SIMPANAN, JSON.stringify(done ? { sent: done } : { f, key: key.current, pending: pending.current }));
    } catch {
      // Penyimpanan dimatikan: formulir tetap jalan tanpa cadangan.
    }
  }

  // Isian atau hasilnya dipulihkan setelah pindah bahasa, muat ulang, atau kembali dari WhatsApp.
  useEffect(() => {
    try {
      const s = JSON.parse(sessionStorage.getItem(SIMPANAN) ?? "{}");
      if (s.sent) {
        setSent(s.sent);
        setScreen({ step: "sent" });
      }
      key.current = s.key ?? "";
      pending.current = s.pending ?? null;
      setF((x) => ({ ...x, ...s.f }));
    } catch {
      // sama
    }
    key.current ||= crypto.randomUUID();
    setRestored(true);
    void load();
  }, []);

  useEffect(() => {
    if (restored && step !== "sent") save();
  }, [f, restored, step]);

  useEffect(() => {
    if (!screen.focus) return;
    const el = document.getElementById(screen.focus);
    el?.focus({ preventScroll: true });
    if (screen.focus === "judul") window.scrollTo({ top: 0, behavior: "instant" });
    else el?.scrollIntoView({ block: "center", behavior: "instant" });
  }, [screen]);

  // ---- Isian ----

  const side = (region: string) => loaded?.wilayah.find((w) => w.nilai === region)?.gudang;
  const from = side(f.kotaAsal);
  const to = side(f.kotaTujuan);
  const hubFrom = from ? HUB[from] : "none";
  const hubTo = to ? HUB[to] : from ? HUB[from === "JKT" ? "BDG" : "JKT"] : "none";
  // Nama di ERP berbahasa Indonesia. Yang belum punya terjemahan tampil apa adanya.
  const region = (v: string) => (t.has(`regions.${v}`) ? t(`regions.${v}`) : v);
  const packaging = (v: string) => (t.has(`packaging.${v}`) ? t(`packaging.${v}`) : v);

  function change(name: Name, value: string) {
    setF((x) => {
      const y = { ...x, [name]: value };
      // Tujuan selalu di sisi seberang asal.
      if (name === "kotaAsal" && side(value) === side(x.kotaTujuan)) y.kotaTujuan = "";
      // "Nama perusahaan" milik pengisi, "Perusahaan penerima" milik pihak seberang. Ganti peran menukar keduanya.
      if (name === "sebagai") [y.namaPerusahaan, y.namaPenerima] = [x.namaPenerima, x.namaPerusahaan];
      return y;
    });
    setErrors((x) => ({ ...x, ...Object.fromEntries([name, ...(TERKAIT[name] ?? [])].map((n) => [n, undefined])) }));
  }
  const bind = (name: Name) => ({
    name,
    label: t(`fields.${name}`, { as: f.sebagai }),
    value: f[name],
    onChange: (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => change(name, e.target.value),
    error: errors[name],
  });
  const choices = (name: Name, values: string[], hints = true) => (
    <fieldset className="field-wide" aria-describedby={errors[name] ? `${name}-error` : undefined}>
      <legend>{t(`fields.${name}`)}</legend>
      <div className={`choices choices-${values.length}`}>
        {values.map((v) => (
          <label className="choice" key={v}>
            <input
              type="radio"
              id={f[name] === v ? name : undefined}
              name={name}
              value={v}
              checked={f[name] === v}
              onChange={() => change(name, v)}
            />
            <span>
              {t(`choices.${v}.label`, { as: f.sebagai })}
              {hints ? <small>{t(`choices.${v}.hint`, { as: f.sebagai, from: hubFrom, to: hubTo })}</small> : null}
            </span>
          </label>
        ))}
      </div>
      {errors[name] ? <FieldError id={`${name}-error`}>{errors[name]}</FieldError> : null}
    </fieldset>
  );
  const regionGroup = (hub: "JKT" | "BDG") => (
    <optgroup label={t(`sides.${hub}`)}>
      {loaded?.wilayah.filter((w) => w.gudang === hub).map((w) => (
        <option key={w.nilai} value={w.nilai}>{region(w.nilai)}</option>
      ))}
    </optgroup>
  );

  // ---- Ringkasan ----

  const koli = bacaAngka(f.koli);
  const kg = bacaAngka(f.beratKg);
  const senderCompany = f.sebagai === "pengirim" ? f.namaPerusahaan : f.namaPenerima;
  const recipientCompany = f.sebagai === "pengirim" ? f.namaPenerima : f.namaPerusahaan;
  const summary = {
    route: t("review.routeValue", { from: region(f.kotaAsal), to: region(f.kotaTujuan) }),
    goods:
      koli !== null && kg !== null
        ? t("review.goodsValue", { count: koli, packaging: packaging(f.kemasan).toLowerCase(), goods: f.namaBarang, kg })
        : f.namaBarang,
    ready: f.tanggalSiap
      ? format.dateTime(new Date(f.tanggalSiap), { weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
      : "",
  };
  const rows: { key: string; value: ReactNode; field: Name }[] = [
    { key: "route", value: summary.route, field: "kotaAsal" },
    { key: "goods", value: summary.goods, field: "namaBarang" },
    { key: "ready", value: summary.ready, field: "tanggalSiap" },
    { key: "pickup", value: t(`review.${f.caraMasuk}`, { company: senderCompany, address: f.alamatJemput, hub: hubFrom }), field: "caraMasuk" },
    { key: "handover", value: t(`review.${f.caraSerah}`, { company: recipientCompany, address: f.alamatTujuan, hub: hubTo }), field: "caraSerah" },
    { key: "payment", value: t(`review.${f.caraBayar}`), field: "caraBayar" },
    {
      key: "contact",
      value: (
        <>
          {t("review.contactValue", { name: f.namaKontak, company: f.namaPerusahaan, as: f.sebagai })}
          {f.email ? <><br />{f.email}</> : null}
          <br />{f.wa}
        </>
      ),
      field: "sebagai",
    },
  ];

  // Tanpa alamat, nama, dan nomor: isi link wa.me ikut tercatat di analitik sebagai alamat tautan keluar.
  const waLines = [
    f.kotaAsal && f.kotaTujuan && `${t("review.route")}: ${summary.route}`,
    f.namaBarang && `${t("review.goods")}: ${summary.goods}`,
    summary.ready && `${t("review.ready")}: ${summary.ready}`,
  ].filter(Boolean);
  if (waLines.length > 0)
    waLines.push(
      ...([["pickup", "caraMasuk"], ["handover", "caraSerah"], ["payment", "caraBayar"]] as const).map(
        ([row, n]) => `${t(`review.${row}`)}: ${t(`choices.${f[n]}.label`, { as: f.sebagai })}`,
      ),
    );
  const waHref = waLink([tWa("quoteForm"), ...waLines].join("\n"));
  const waAnchor = (label: string, className: string, href = waHref) => (
    <a href={href} className={className} target="_blank" rel="noopener noreferrer">
      <WhatsAppIcon />
      <span>{label}</span>
    </a>
  );

  // ---- Langkah ----

  function review(e: FormEvent) {
    e.preventDefault();
    if (!loaded) return;
    const wrong = Object.entries(periksaIsi(f, hariIniWib()));
    if (wrong.length > 0) {
      setErrors(Object.fromEntries(wrong.map(([n, k]) => [n, t(`errors.${k}`)])));
      setScreen({ step: "form", focus: "galat" });
      return;
    }
    setErrors({});
    setNotice(null);
    setCheckFailed(false);
    setScreen({ step: "review", focus: "judul" });
  }

  function edit(field: Name) {
    setScreen({ step: "form", focus: field });
  }

  function newCheck() {
    setCheckFailed(false);
    setToken(null);
    setCheckRound((n) => n + 1);
  }

  async function send() {
    const again = resend();
    if (busy || (!token && !again)) return;
    const { alamatJemput, alamatTujuan, email, ...rest } = f;
    const body = again ?? JSON.stringify({
      ...rest,
      ...(f.caraMasuk === "dijemput" && { alamatJemput }),
      ...(f.caraSerah === "diantar" && { alamatTujuan }),
      ...(email.trim() && { email }),
      koli,
      beratKg: kg,
      tokenBot: token,
    });
    // Disimpan sebelum dikirim: tab bisa dimuat ulang selagi menunggu jawaban.
    pending.current = { body, from: JSON.stringify(f) };
    save();
    setBusy(true);
    setNotice(null);
    const { data, galat } = await panggilErp<Sent>("permintaan", body, key.current);
    setBusy(false);
    trackEvent("quote_request_submit", { result: galat?.kode ?? "sent" });

    if (data) {
      pending.current = null;
      save(data);
      setSent(data);
      setScreen({ step: "sent", focus: "judul" });
      return;
    }
    if (BELUM_PASTI.includes(galat.kode)) {
      setNotice({ key: "down" });
      return;
    }

    // Batas laju bisa menolak sebelum ERP memeriksa kuncinya, jadi kiriman ulang yang belum pasti tetap disimpan.
    if (!(again && galat.kode === "TERLALU_SERING")) {
      // Token sudah terpakai, jadi kiriman berikutnya butuh pemeriksaan baru.
      pending.current = null;
      newCheck();
    }
    const wrong = Object.entries(galat.isian ?? {}).filter(([n]) => n in ISI_KOSONG);
    if (wrong.length > 0) {
      setErrors(Object.fromEntries(wrong.map(([n, pesan]) => [n, locale === "id" ? pesan : t(`errors.${n}`)])));
      setScreen({ step: "form", focus: "galat" });
    } else if (galat.isian?.["Idempotency-Key"]) {
      key.current = crypto.randomUUID();
      setNotice({ key: "duplicate" });
    } else if (galat.kode === "TERLALU_SERING") {
      const jam = galat.rincian?.jam ?? "";
      setNotice({ key: "limited", time: locale === "en" ? jam.replace(".", ":") : jam });
    } else setNotice({ key: galat.kode === "ANTI_BOT" ? "bot" : "down" });
    save();
  }

  function startOver() {
    key.current = crypto.randomUUID();
    setF(ISI_KOSONG);
    setSent(null);
    setCopied(null);
    setNotice(null);
    setToken(null);
    setScreen({ step: "form", focus: "judul" });
  }

  async function copy() {
    linkInput.current?.select();
    try {
      await navigator.clipboard.writeText(sent!.tautan);
      setCopied("copied");
    } catch {
      setCopied("copyFailed");
    }
  }

  // ---- Layar ----

  const aside = (title: string) => (
    <aside className="panel quote-next">
      <h2>{title}</h2>
      <ol>
        {(t.raw("next") as { title: string; desc: string }[]).map((n) => (
          <li key={n.title}>
            <strong>{n.title}</strong>
            <span>{n.desc}</span>
          </li>
        ))}
      </ol>
    </aside>
  );

  if (step === "sent" && sent)
    return (
      <section className="quote quote-sent" id="permintaan">
        <div className="container quote-grid">
          <div>
            <h1 id="judul" tabIndex={-1}>{t("sentTitle")}</h1>
            <p className="muted">{t("sentNumber")}</p>
            <p className="quote-number">{sent.nomor}</p>
            <Field name="tautan" label={t("sentLink")} hint={t("sentLinkHint")} value={sent.tautan} readOnly ref={linkInput} onFocus={(e) => e.target.select()} />
            <div className="quote-actions">
              <button type="button" className="btn btn-primary btn-form" onClick={copy}>{t(copied === "copied" ? "copied" : "copy")}</button>
              {/* Tombol, bukan tautan: analitik mencatat alamat tautan keluar, dan alamat ini rahasia. */}
              <button type="button" className="btn btn-outline btn-form" onClick={() => window.location.assign(sent.tautan)}>{t("open")}</button>
            </div>
            {/* Keberhasilan sudah terbaca di tombolnya, jadi di sini hanya untuk pembaca layar. */}
            <p role="status" className={copied === "copied" ? "sr-only" : "muted"}>{copied ? t(copied) : null}</p>
            <p className="muted quote-small">{t("sentWarning")}</p>
            {waAnchor(t("ask"), "btn btn-outline btn-form", waLink(tWa("quoteSent", { number: sent.nomor })))}
            <div className="quote-again">
              <p className="muted quote-small">{t("startOverNote")}</p>
              <button type="button" className="text-link" onClick={startOver}>{t("startOver")}</button>
            </div>
          </div>
          {aside(t("sentNext"))}
        </div>
      </section>
    );

  if (step === "review" && loaded)
    return (
      <section className="quote quote-review" id="permintaan">
        <div className="container">
          <h1 id="judul" tabIndex={-1}>{t("reviewTitle")}</h1>
          <div className="quote-grid">
            <dl className="panel">
              {rows.map(({ key: k, value, field }) => (
                <div key={k}>
                  <dt>{t(`review.${k}`)}</dt>
                  <dd>{value}</dd>
                  <dd>
                    <button type="button" className="text-link" aria-label={t("changeRow", { row: t(`review.${k}`) })} onClick={() => edit(field)} disabled={busy}>
                      {t("change")}
                    </button>
                  </dd>
                </div>
              ))}
            </dl>
            <div className="quote-send">
              <div className="bot-check">
                <div role="status">
                  {token ? (
                    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden="true">
                      <path d="M4 12.5l5.5 5.5L20 7" />
                    </svg>
                  ) : checkFailed ? null : (
                    <span className="spinner" aria-hidden="true" />
                  )}
                  <p>
                    <strong>{t(token ? "botPassed" : checkFailed ? "botFailed" : "botChecking")}</strong>
                    <span>{t(checkFailed && !token ? "botFailedBody" : "botBy")}</span>
                  </p>
                </div>
                <Turnstile
                  key={checkRound}
                  siteKey={loaded.siteKey}
                  locale={locale}
                  onToken={(v) => {
                    setToken(v);
                    if (v) setCheckFailed(false);
                  }}
                  onFail={() => {
                    setToken(null);
                    setCheckFailed(true);
                  }}
                />
                {checkFailed && !token ? (
                  <>
                    <button type="button" className="btn btn-outline btn-form" onClick={newCheck}>{t("retry")}</button>
                    {waAnchor(t("sendWa"), "text-link")}
                  </>
                ) : null}
              </div>
              <button type="button" className="btn btn-primary btn-form" onClick={send} aria-disabled={busy || (!token && !resend())}>
                {busy ? <span className="spinner" aria-hidden="true" /> : null}
                {t(busy ? "sending" : notice?.key === "down" ? "sendAgain" : "send")}
              </button>
              <div role="alert">
                {notice ? (
                  <div className={notice.key === "limited" ? "notice notice-error" : "notice"}>
                    <p className="notice-title">{t(`notices.${notice.key}.title`)}</p>
                    <p>{t(`notices.${notice.key}.body`, { time: notice.time ?? "" })}</p>
                    {waAnchor(t("sendWa"), "text-link")}
                  </div>
                ) : null}
              </div>
              <p className="muted quote-small">{t("sendNote")}</p>
            </div>
          </div>
        </div>
      </section>
    );

  const wrongFields = (Object.keys(ISI_KOSONG) as Name[]).filter((n) => errors[n]);
  const placeholder = (text: string) => <option value="">{loaded ? text : t("loading")}</option>;

  return (
    <section className="quote" id="permintaan">
      <div className="container">
        <h1 id="judul" tabIndex={-1}>{t("title")}</h1>
        <p className="quote-intro">{t("intro")}</p>
        <div className="quote-grid">
          {options === "failed" ? (
            <div className="notice" role="alert">
              <p className="notice-title">{t("loadFailedTitle")}</p>
              <p>{t("loadFailedBody")}</p>
              <div className="quote-actions">
                {waAnchor(t("sendWa"), "btn btn-primary btn-form")}
                <button type="button" className="btn btn-outline btn-form" onClick={load}>{t("retry")}</button>
              </div>
            </div>
          ) : (
            <form onSubmit={review} noValidate>
              {wrongFields.length > 0 ? (
                <div className="notice notice-error" id="galat" tabIndex={-1} role="group" aria-labelledby="galat-judul">
                  <p className="notice-title" id="galat-judul">{t("wrongCount", { count: wrongFields.length })}</p>
                  <p className="quote-wrong">
                    {wrongFields.map((n) => (
                      <button type="button" className="text-link" key={n} onClick={() => setScreen({ step: "form", focus: n === "kotaTujuan" && !from ? "kotaAsal" : n })}>
                        {t(`fields.${n}`, { as: f.sebagai })}
                      </button>
                    ))}
                  </p>
                </div>
              ) : null}

              <div className="quote-group">
                <h2>{t("groups.route")}</h2>
                <div>
                  <Field {...bind("kotaAsal")} disabled={!loaded}>
                    {placeholder(t("pickRegion"))}
                    {regionGroup("JKT")}
                    {regionGroup("BDG")}
                  </Field>
                  <Field {...bind("kotaTujuan")} disabled={!from}>
                    {placeholder(t(from ? "pickRegion" : "pickOriginFirst"))}
                    {from ? regionGroup(from === "JKT" ? "BDG" : "JKT") : null}
                  </Field>
                  {from && to ? (
                    <p className="field-wide muted quote-small">{t("routeNote", { from: hubFrom, to: hubTo, handover: f.caraSerah })}</p>
                  ) : null}
                </div>
              </div>

              <div className="quote-group">
                <h2>{t("groups.goods")}</h2>
                <div>
                  <Field {...bind("namaBarang")} maxLength={120} autoComplete="off" />
                  <Field {...bind("kemasan")} disabled={!loaded}>
                    {placeholder(t("pickPackaging"))}
                    {loaded?.kemasan.map((k) => <option key={k} value={k}>{packaging(k)}</option>)}
                  </Field>
                  <Field {...bind("koli")} inputMode="numeric" maxLength={12} autoComplete="off" />
                  <Field {...bind("beratKg")} inputMode="decimal" maxLength={12} autoComplete="off" />
                  <Field {...bind("tanggalSiap")} type="date" min={loaded ? hariIniWib() : undefined} />
                </div>
              </div>

              <div className="quote-group">
                <h2>{t("groups.handover")}</h2>
                <div>
                  {choices("caraMasuk", ["dijemput", "diantar_sendiri"])}
                  {f.caraMasuk === "dijemput" ? <Field {...bind("alamatJemput")} maxLength={300} wide /> : null}
                  {choices("caraSerah", ["diantar", "diambil"])}
                  <Field {...bind("namaPenerima")} maxLength={120} autoComplete="off" wide />
                  {f.caraSerah === "diantar" ? <Field {...bind("alamatTujuan")} maxLength={300} autoComplete="off" wide /> : null}
                </div>
              </div>

              <div className="quote-group">
                <h2>{t("groups.payment")}</h2>
                <div>{choices("caraBayar", ["di_muka", "setelah_terkirim", "di_gudang"])}</div>
              </div>

              <div className="quote-group">
                <h2>{t("groups.contact")}</h2>
                <div>
                  {choices("sebagai", ["pengirim", "penerima"], false)}
                  <Field {...bind("namaPerusahaan")} maxLength={120} autoComplete="organization" />
                  <Field {...bind("namaKontak")} maxLength={80} autoComplete="name" />
                  <Field {...bind("email")} type="email" maxLength={200} autoComplete="email" />
                  <Field {...bind("wa")} type="tel" maxLength={30} autoComplete="tel" />
                </div>
              </div>

              <div className="quote-submit">
                <button type="submit" className="btn btn-primary btn-form" aria-disabled={!loaded}>{t("review.button")}</button>
                {waAnchor(t("preferWa"), "text-link")}
              </div>
            </form>
          )}
          {aside(t("afterTitle"))}
        </div>
      </div>
    </section>
  );
}
