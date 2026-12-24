"use client";

import { useEffect, useRef } from "react";

type Api = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string;
  remove: (id: string) => void;
};
declare global {
  interface Window {
    turnstile?: Api;
  }
}

const SKRIP = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const BATAS_MUAT_MS = 10_000;

/**
 * Pemeriksaan Cloudflare Turnstile. Kotaknya baru terlihat kalau Cloudflare meminta pengunjung menekan sesuatu.
 * Satu token hanya berlaku sekali: pasang ulang komponen ini (ganti `key`) untuk mendapat yang baru.
 */
export default function Turnstile({
  siteKey, locale, onToken, onFail,
}: {
  siteKey: string;
  locale: string;
  onToken: (token: string | null) => void;
  onFail: () => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const handlers = useRef({ onToken, onFail });
  useEffect(() => {
    handlers.current = { onToken, onFail };
  });

  useEffect(() => {
    let id: string | undefined;
    const render = () => {
      if (id || !box.current || !window.turnstile) return;
      id = window.turnstile.render(box.current, {
        sitekey: siteKey,
        language: locale,
        appearance: "interaction-only",
        // Ukuran flexible paling sempit 300 px, lebih lebar dari isi layar 320 px.
        size: box.current.clientWidth < 300 ? "compact" : "flexible",
        callback: (token: string) => handlers.current.onToken(token),
        "expired-callback": () => handlers.current.onToken(null),
        "error-callback": () => handlers.current.onFail(),
      });
    };

    handlers.current.onToken(null);
    if (window.turnstile) {
      render();
      return () => { if (id) window.turnstile?.remove(id); };
    }

    const script = document.createElement("script");
    script.src = SKRIP;
    script.async = true;
    script.onload = render;
    const fail = () => {
      if (window.turnstile) return;
      script.remove();
      handlers.current.onFail();
    };
    script.onerror = fail;
    const timer = setTimeout(fail, BATAS_MUAT_MS);
    document.head.append(script);
    return () => {
      clearTimeout(timer);
      script.onload = script.onerror = null;
      if (id) window.turnstile?.remove(id);
    };
  }, [siteKey, locale]);

  return <div ref={box} />;
}
