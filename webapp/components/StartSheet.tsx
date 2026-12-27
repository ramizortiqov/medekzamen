"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { IconDownload, IconEye, IconSend, IconShare } from "./icons";
import { useFileActions } from "./useFileActions";

/** Шторка «Ассистент»: режим (тест / карточки) и количество вопросов. */
export default function StartSheet({ id, title, canSend = true, onClose }: { id: number; title: string; canSend?: boolean; onClose: () => void }) {
  const router = useRouter();
  const { download, send, share, toastEl, busy } = useFileActions(id, title, canSend);
  const [mode, setMode] = useState<"test" | "cards">("test");
  const go = (n: string) => router.push(`/${mode === "test" ? "test" : "cards"}/${id}?n=${n}`);

  const tile = (m: "test" | "cards", icon: string, name: string, hint: string) => (
    <button
      onClick={() => setMode(m)}
      style={{
        flex: "1 1 0", minWidth: 0, padding: 14, borderRadius: 16, textAlign: "left", cursor: "pointer", color: "var(--text)",
        border: `1.5px solid ${mode === m ? "var(--accent)" : "var(--line)"}`,
        background: mode === m ? "var(--accent-soft)" : "var(--surface)",
      }}
    >
      <div style={{ fontSize: 24 }}>{icon}</div>
      <div style={{ fontWeight: 700, marginTop: 4 }}>{name}</div>
      <div style={{ color: "var(--muted)", fontSize: 12, marginTop: 2 }}>{hint}</div>
    </button>
  );

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, zIndex: 50, background: "rgba(0,0,0,.5)", display: "flex", alignItems: "flex-end", justifyContent: "center" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: "100%", maxWidth: 720, minWidth: 0, maxHeight: "calc(100dvh - 24px)", overflowX: "hidden", overflowY: "auto", overscrollBehavior: "contain", background: "var(--bg)", borderRadius: "24px 24px 0 0",
          padding: "20px 16px calc(20px + env(safe-area-inset-bottom))", boxShadow: "0 -10px 40px rgba(0,0,0,.35)",
        }}
      >
        <div style={{ width: 40, height: 4, borderRadius: 4, background: "var(--line)", margin: "0 auto 14px" }} />
        <div style={{ fontWeight: 750, fontSize: 18, overflowWrap: "anywhere" }}>{title}</div>
        <div style={{ color: "var(--muted)", fontSize: 13, margin: "2px 0 14px" }}>Выберите режим</div>
        <div style={{ display: "flex", gap: 10 }}>
          {tile("test", "📝", "Тест", "Выберите верный вариант")}
          {tile("cards", "🃏", "Карточки", "Переверните и оцените себя")}
        </div>
        <div style={{ fontWeight: 650, margin: "18px 0 10px" }}>Сколько вопросов?</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, minmax(0, 1fr))", gap: 8 }}>
          {["10", "25", "50", "all"].map((n) => (
            <button key={n} className="btn" style={{ padding: "13px 0" }} onClick={() => go(n)}>
              {n === "all" ? "Все" : n}
            </button>
          ))}
        </div>
        <button className="btn ghost" style={{ width: "100%", marginTop: 14, padding: 13 }} onClick={() => router.push(`/view/${id}`)}>
          <IconEye />Просмотр теста с ответами
        </button>
        <div style={{ display: "grid", gridTemplateColumns: canSend ? "repeat(3, minmax(0, 1fr))" : "repeat(2, minmax(0, 1fr))", gap: 8, marginTop: 14 }}>
          <button className="btn ghost" style={{ flexDirection: "column", gap: 4, padding: "10px 4px", fontSize: 12 }} onClick={download} disabled={!!busy}>{busy === "download" ? <span className="spin" /> : <IconDownload />}Скачать</button>
          {canSend && <button className="btn ghost" style={{ flexDirection: "column", gap: 4, padding: "10px 4px", fontSize: 12 }} onClick={send} disabled={!!busy}>{busy === "send" ? <span className="spin" /> : <IconSend />}В чат</button>}
          <button className="btn ghost" style={{ flexDirection: "column", gap: 4, padding: "10px 4px", fontSize: 12 }} onClick={share} disabled={!!busy}>{busy === "share" ? <span className="spin" /> : <IconShare />}Поделиться</button>
        </div>
        <button className="btn ghost" style={{ width: "100%", marginTop: 10 }} onClick={onClose}>Закрыть</button>
        {toastEl}
      </div>
    </div>
  );
}
