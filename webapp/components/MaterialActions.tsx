"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

type WebApp = {
  initData?: string;
  isVersionAtLeast?: (v: string) => boolean;
  downloadFile?: (p: { url: string; file_name: string }) => void;
  openLink?: (url: string) => void;
  openTelegramLink?: (url: string) => void;
  shareMessage?: (id: string, cb?: (sent: boolean) => void) => void;
};
const wa = () => (window as unknown as { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp;

export default function MaterialActions({ id, title, canSend, test }: { id: number; title: string; canSend: boolean; test?: boolean }) {
  const router = useRouter();
  const [pickCount, setPickCount] = useState(false);
  const [state, setState] = useState<Record<string, "busy" | "ok" | "err" | undefined>>({});
  const [msg, setMsg] = useState("");
  const set = (k: string, v: "busy" | "ok" | "err" | undefined) => setState((s) => ({ ...s, [k]: v }));

  async function download() {
    set("dl", "busy");
    try {
      const r = await fetch(`/api/file/${id}/link`, { method: "POST" });
      if (!r.ok) throw new Error();
      const { url, name } = (await r.json()) as { url: string; name: string };
      const abs = new URL(url, location.origin).toString();
      const w = wa();
      if (w?.initData && w.downloadFile && w.isVersionAtLeast?.("8.0")) w.downloadFile({ url: abs, file_name: name });
      else if (w?.initData && w.openLink) w.openLink(abs);
      else location.href = abs;
      set("dl", undefined);
    } catch {
      set("dl", "err");
    }
  }

  async function send() {
    set("send", "busy");
    setMsg("");
    const r = await fetch(`/api/file/${id}/send`, { method: "POST" }).catch(() => null);
    if (r?.ok) {
      set("send", "ok");
      setMsg("Отправлено в чат с ботом. Оттуда можно переслать или сохранить в «Избранное».");
    } else {
      set("send", "err");
      const j = await r?.json().catch(() => ({}));
      setMsg(j?.error === "bot_blocked" ? "Нажмите /start в боте и попробуйте снова." : "Не удалось отправить. Попробуйте позже.");
    }
  }

  async function share() {
    const url = location.href;
    const text = title;
    const w = wa();
    // Лучший вариант: отправить сам файл в выбранный чат (Telegram 8.0+).
    if (canSend && w?.initData && w.shareMessage && w.isVersionAtLeast?.("8.0")) {
      set("share", "busy");
      const r = await fetch(`/api/file/${id}/share`, { method: "POST" }).catch(() => null);
      const j = r?.ok ? await r.json().catch(() => null) : null;
      set("share", undefined);
      if (j?.id) return w.shareMessage(j.id);
    }
    if (w?.initData && w.openTelegramLink) {
      w.openTelegramLink(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`);
    } else if (navigator.share) {
      await navigator.share({ title: text, url }).catch(() => {});
    } else {
      await navigator.clipboard?.writeText(url).catch(() => {});
      setMsg("Ссылка скопирована.");
    }
  }

  return (
    <>
      <div className="actions">
        <button className="btn sm" onClick={download} disabled={state.dl === "busy"}>
          {state.dl === "busy" ? "Готовим…" : "⬇ Скачать"}
        </button>
        {canSend && (
          <button className="btn sm ghost" onClick={send} disabled={state.send === "busy"}>
            {state.send === "busy" ? "Отправляем…" : state.send === "ok" ? "✓ В чате" : "📨 В чат"}
          </button>
        )}
        {test && <button className="btn sm" style={{ background: "var(--ok)" }} onClick={() => setPickCount((v) => !v)}>🧪 Тест</button>}
        <button className="btn sm ghost" onClick={share} disabled={state.share === "busy"}>↗ Поделиться</button>
      </div>
      {pickCount && (
        <div style={{ marginTop: 12, padding: 14, borderRadius: 16, background: "var(--surface-2)" }}>
          <div style={{ fontWeight: 600, marginBottom: 10 }}>Сколько вопросов?</div>
          <div className="actions" style={{ marginTop: 0 }}>
            {["10", "25", "50", "all"].map((n) => (
              <button key={n} className="btn sm" onClick={() => router.push(`/test/${id}?n=${n}`)}>
                {n === "all" ? "Все" : n}
              </button>
            ))}
          </div>
        </div>
      )}
      {state.dl === "err" && <div style={{ color: "var(--danger)", fontSize: 13, marginTop: 8 }}>Не удалось скачать</div>}
      {msg && <div style={{ color: state.send === "err" ? "var(--danger)" : "var(--muted)", fontSize: 13, marginTop: 8 }}>{msg}</div>}
    </>
  );
}
