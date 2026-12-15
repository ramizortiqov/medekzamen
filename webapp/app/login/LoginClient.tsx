"use client";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";

const MESSAGES: Record<string, string> = {
  unregistered: "Вас нет в базе. Сначала зарегистрируйтесь в боте (команда /start), затем вернитесь сюда.",
  blocked: "Доступ ограничен администратором.",
  not_subscribed: "Подпишитесь на канал, чтобы пользоваться приложением, и войдите снова.",
  invalid: "Не удалось проверить вход через Telegram. Попробуйте ещё раз.",
};

declare global {
  interface Window {
    Telegram?: { WebApp?: { initData?: string; ready: () => void; expand: () => void } };
  }
}

export default function LoginClient({ error, bot, channel }: { error: string | null; bot: string; channel: string }) {
  const router = useRouter();
  const widget = useRef<HTMLDivElement>(null);
  const [err, setErr] = useState<string | null>(error);
  const [busy, setBusy] = useState(false);
  const [reason, setReason] = useState<string | null>(null);

  useEffect(() => {
    // Внутри Telegram (Mini App) входим автоматически по initData.
    const s = document.createElement("script");
    s.src = "https://telegram.org/js/telegram-web-app.js";
    s.async = true;
    s.onload = async () => {
      const wa = window.Telegram?.WebApp;
      if (wa?.initData) {
        wa.ready();
        wa.expand();
        setBusy(true);
        const r = await fetch("/api/auth/telegram", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ initData: wa.initData }),
        });
        if (r.ok) return router.replace("/");
        const j = await r.json().catch(() => ({}));
        setErr(j.result ?? "invalid");
        if (j.reason) setReason(j.reason);
        setBusy(false);
      } else if (bot && widget.current && !widget.current.firstChild) {
        // Обычный браузер: официальный виджет «Войти через Telegram».
        const w = document.createElement("script");
        w.src = "https://telegram.org/js/telegram-widget.js?22";
        w.async = true;
        w.setAttribute("data-telegram-login", bot);
        w.setAttribute("data-size", "large");
        w.setAttribute("data-radius", "14");
        w.setAttribute("data-auth-url", "/api/auth/telegram");
        w.setAttribute("data-request-access", "write");
        widget.current.appendChild(w);
      }
    };
    document.head.appendChild(s);
  }, [bot, router]);

  return (
    <main className="login">
      <div>
        <div className="logo">🩺</div>
        <h1>MedEkzamen</h1>
        <p>Экзамены, лекции, практика и видео — быстро и в одном месте.</p>
        {err && <div className="notice err" style={{ maxWidth: 360, margin: "0 auto 20px" }}>{MESSAGES[err] ?? MESSAGES.invalid}{reason && <div style={{ fontSize: 12, opacity: 0.7, marginTop: 6 }}>Код: {reason}</div>}</div>}
        {err === "not_subscribed" && channel && (
          <p><a className="btn" href={channel}>Открыть канал</a></p>
        )}
        {busy ? <p>Входим…</p> : <div ref={widget} style={{ display: "flex", justifyContent: "center", minHeight: 46 }} />}
        {bot && (
          <p style={{ fontSize: 13 }}>
            Ещё не зарегистрированы? <a href={`https://t.me/${bot}`} style={{ color: "var(--accent)", fontWeight: 600 }}>Откройте бота</a>
          </p>
        )}
      </div>
    </main>
  );
}
