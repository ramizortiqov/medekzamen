"use client";
import { useState } from "react";

type WebApp = {
  initData?: string;
  isVersionAtLeast?: (v: string) => boolean;
  downloadFile?: (p: { url: string; file_name: string }) => void;
  openLink?: (url: string) => void;
};

export default function DownloadButton({ id }: { id: number }) {
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState(false);

  async function onClick() {
    setBusy(true);
    setErr(false);
    try {
      const r = await fetch(`/api/file/${id}/link`, { method: "POST" });
      if (!r.ok) throw new Error();
      const { url, name } = (await r.json()) as { url: string; name: string };
      const abs = new URL(url, location.origin).toString();
      const wa = (window as unknown as { Telegram?: { WebApp?: WebApp } }).Telegram?.WebApp;
      if (wa?.initData && wa.downloadFile && wa.isVersionAtLeast?.("8.0")) {
        wa.downloadFile({ url: abs, file_name: name });
      } else if (wa?.initData && wa.openLink) {
        wa.openLink(abs);
      } else {
        location.href = abs;
      }
    } catch {
      setErr(true);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <button className="btn sm" onClick={onClick} disabled={busy}>
        {busy ? "Готовим…" : "⬇ Скачать"}
      </button>
      {err && <span style={{ color: "var(--danger)", fontSize: 13 }}>Не удалось скачать</span>}
    </>
  );
}
