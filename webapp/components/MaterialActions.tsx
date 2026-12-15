"use client";
import { useEffect, useRef, useState } from "react";
import { IconDots, IconDownload, IconSend, IconShare } from "./icons";
import { useFileActions } from "./useFileActions";

/** Меню «⋯» в углу карточки материала: скачать, в чат, поделиться. */
export default function MaterialActions({ id, title, canSend }: { id: number; title: string; canSend: boolean }) {
  const [menu, setMenu] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const { download, send, share, toastEl } = useFileActions(id, title, canSend);

  useEffect(() => {
    if (!menu) return;
    const close = (e: PointerEvent) => { if (!box.current?.contains(e.target as Node)) setMenu(false); };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [menu]);

  const item = (icon: React.ReactNode, label: string, fn: () => void) => (
    <button
      key={label}
      onClick={() => { setMenu(false); fn(); }}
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
      {toastEl}
    </>
  );
}
