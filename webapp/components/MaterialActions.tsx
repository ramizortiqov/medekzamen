"use client";
import { useEffect, useRef, useState } from "react";
import AssistantIcon from "./AssistantIcon";
import StartSheet from "./StartSheet";

type WebApp = {
  initData?: string;
  isVersionAtLeast?: (v: string) => boolean;
  downloadFile?: (p: { url: string; file_name: string }) => void;
  openLink?: (url: string) => void;
  openTelegramLink?: (url: string) => void;
  shareMessage?: (id: string, cb?: (sent: boolean) => void) => void;
};
const wa = () => (window as unknown as { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp;

const I = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const IconDots = () => (<svg {...I} fill="currentColor" stroke="none"><circle cx="12" cy="5" r="1.9" /><circle cx="12" cy="12" r="1.9" /><circle cx="12" cy="19" r="1.9" /></svg>);
const IconDownload = () => (<svg {...I}><path d="M12 3v12" /><path d="m7 11 5 5 5-5" /><path d="M5 20h14" /></svg>);
const IconSend = () => (<svg {...I}><path d="M21 3 10 14" /><path d="m21 3-7 18-4-7-7-4 18-7Z" /></svg>);
const IconShare = () => (<svg {...I}><circle cx="18" cy="5" r="2.6" /><circle cx="6" cy="12" r="2.6" /><circle cx="18" cy="19" r="2.6" /><path d="m8.3 10.7 7.4-4.3" /><path d="m8.3 13.3 7.4 4.3" /></svg>);

export default function MaterialActions({ id, title, canSend, test }: { id: number; title: string; canSend: boolean; test?: boolean }) {
  const [menu, setMenu] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [toast, setToast] = useState("");
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);

  function say(t: string) {
    setToast(t);
    setTimeout(() => setToast(""), 3500);
  }

  async function download() {
    setMenu(false);
    say("Готовим файл…");
    try {
      const r = await fetch(`/api/file/${id}/link`, { method: "POST" });
      if (!r.ok) throw new Error();
      const { url, name } = (await r.json()) as { url: string; name: string };
      const abs = new URL(url, location.origin).toString();
      const w = wa();
      if (w?.initData && w.downloadFile && w.isVersionAtLeast?.("8.0")) w.downloadFile({ url: abs, file_name: name });
      else if (w?.initData && w.openLink) w.openLink(abs);
      else location.href = abs;
      setToast("");
    } catch {
      say("Не удалось скачать");
    }
  }

  async function send() {
    setMenu(false);
    say("Отправляем в чат…");
    const r = await fetch(`/api/file/${id}/send`, { method: "POST" }).catch(() => null);
    if (r?.ok) return say("Отправлено в чат с ботом. Оттуда можно переслать или сохранить в «Избранное».");
    const j = await r?.json().catch(() => ({}));
    say(j?.error === "bot_blocked" ? "Нажмите /start в боте и попробуйте снова." : "Не удалось отправить. Попробуйте позже.");
  }

  async function share() {
    setMenu(false);
    const url = location.href;
    const w = wa();
    if (canSend && w?.initData && w.shareMessage && w.isVersionAtLeast?.("8.0")) {
      const r = await fetch(`/api/file/${id}/share`, { method: "POST" }).catch(() => null);
      const j = r?.ok ? await r.json().catch(() => null) : null;
      if (j?.id) return w.shareMessage(j.id);
    }
    if (w?.initData && w.openTelegramLink) {
      w.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
    } else if (navigator.share) {
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(url).catch(() => {});
      say("Ссылка скопирована.");
    }
  }

  const item = (icon: React.ReactNode, label: string, fn: () => void) => (
    <button
      key={label}
      onClick={fn}
      style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", padding: "12px 16px", background: "none", border: 0, color: "var(--text)", fontSize: 15, cursor: "pointer", textAlign: "left" }}
    >
      <span style={{ color: "var(--muted)", display: "grid" }}>{icon}</span>
      {label}
    </button>
  );

  return (
    <>
      <div ref={box} style={{ position: "absolute", top: 8, right: 8, zIndex: menu ? 30 : 5 }}>
        <button
          aria-label="Меню"
          onClick={() => setMenu((v) => !v)}
          style={{ width: 36, height: 36, borderRadius: 12, border: 0, background: menu ? "var(--surface-2)" : "transparent", color: "var(--muted)", display: "grid", placeItems: "center", cursor: "pointer" }}
        >
          <IconDots />
        </button>
        {menu && (
          <div style={{ position: "absolute", right: 0, top: 40, minWidth: 210, background: "var(--surface)", borderRadius: 16, boxShadow: "0 12px 40px rgba(0,0,0,.35)", border: "1px solid var(--line)", overflow: "hidden", padding: "4px 0" }}>
            {item(<IconDownload />, "Скачать", download)}
            {canSend && item(<IconSend />, "В чат", send)}
            {item(<IconShare />, "Поделиться", share)}
          </div>
        )}
      </div>

      {test && (
        <div className="actions">
          <button className="btn sm" style={{ background: "linear-gradient(135deg,var(--accent),var(--accent-2))", gap: 6 }} onClick={() => setSheet(true)}>
            <AssistantIcon size={18} color="#fff" /> Ассистент
          </button>
        </div>
      )}
      {sheet && <StartSheet id={id} title={title.replace(/\.txt$/i, "")} onClose={() => setSheet(false)} />}
      {toast && (
        <div style={{ position: "fixed", left: 16, right: 16, bottom: "calc(var(--nav-h) + 24px + env(safe-area-inset-bottom))", zIndex: 60, maxWidth: 520, margin: "0 auto", background: "#1b2438", color: "#fff", padding: "12px 16px", borderRadius: 14, fontSize: 14, boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>
          {toast}
        </div>
      )}
    </>
  );
}
