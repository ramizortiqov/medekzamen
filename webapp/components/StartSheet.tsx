"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

/** Шторка «Ассистент»: режим (тест / карточки) и количество вопросов. */
export default function StartSheet({ id, title, onClose }: { id: number; title: string; onClose: () => void }) {
  const router = useRouter();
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
          width: "100%", maxWidth: 720, minWidth: 0, overflow: "hidden", background: "var(--bg)", borderRadius: "24px 24px 0 0",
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
        <button className="btn ghost" style={{ width: "100%", marginTop: 12 }} onClick={onClose}>Отмена</button>
      </div>
    </div>
  );
}
