"use client";
import { useState } from "react";

type WebApp = {
  initData?: string;
  isVersionAtLeast?: (v: string) => boolean;
  downloadFile?: (p: { url: string; file_name: string }) => void;
  openLink?: (url: string) => void;
  openTelegramLink?: (url: string) => void;
  shareMessage?: (id: string, cb?: (sent: boolean) => void) => void;
  HapticFeedback?: { impactOccurred?: (s: string) => void };
};
const wa = () => (window as unknown as { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp;

/** Скачать / отправить в чат / поделиться — общая логика для меню «⋯» и окна Ассистента. */
export type Busy = "download" | "send" | "share" | null;

function haptic() {
  try { wa()?.HapticFeedback?.impactOccurred?.("light"); } catch {}
  try { navigator.vibrate?.(8); } catch {}
}

export function useFileActions(id: number, title: string, canSend: boolean) {
  const [toast, setToast] = useState("");
  const [busy, setBusy] = useState<Busy>(null);
  const run = (kind: Exclude<Busy, null>, fn: () => Promise<void>) => async () => {
    if (busy) return;
    haptic();
    setBusy(kind);
    try { await fn(); } finally { setBusy(null); }
  };
  const say = (t: string) => {
    setToast(t);
    setTimeout(() => setToast(""), 3500);
  };

  const download = run("download", async () => {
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
  });

  const send = run("send", async () => {
    say("Отправляем в чат…");
    const r = await fetch(`/api/file/${id}/send`, { method: "POST" }).catch(() => null);
    if (r?.ok) return say("Отправлено в чат с ботом. Оттуда можно переслать или сохранить в «Избранное».");
    const j = await r?.json().catch(() => ({}));
    say(j?.error === "bot_blocked" ? "Нажмите /start в боте и попробуйте снова." : "Не удалось отправить. Попробуйте позже.");
  });

  const share = run("share", async () => {
    say("Открываем «Поделиться»…");
    const url = location.href;
    const w = wa();
    if (canSend && w?.initData && w.shareMessage && w.isVersionAtLeast?.("8.0")) {
      const r = await fetch(`/api/file/${id}/share`, { method: "POST" }).catch(() => null);
      const j = r?.ok ? await r.json().catch(() => null) : null;
      if (j?.id) { setToast(""); return w.shareMessage(j.id); }
    }
    if (w?.initData && w.openTelegramLink) {
      setToast("");
      w.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`);
    } else if (navigator.share) {
      setToast("");
      await navigator.share({ title, url }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(url).catch(() => {});
      say("Ссылка скопирована.");
    }
  });

  const toastEl = toast ? (
    <div style={{ position: "fixed", left: 16, right: 16, top: "calc(16px + env(safe-area-inset-top))", zIndex: 80, maxWidth: 520, margin: "0 auto", background: "#1b2438", color: "#fff", padding: "12px 16px", borderRadius: 14, fontSize: 14, boxShadow: "0 10px 30px rgba(0,0,0,.4)" }}>
      {toast}
    </div>
  ) : null;

  return { download, send, share, toastEl, busy };
}
