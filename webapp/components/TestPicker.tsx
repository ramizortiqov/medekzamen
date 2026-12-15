"use client";
import { useState } from "react";
import AssistantIcon from "./AssistantIcon";
import StartSheet from "./StartSheet";

export type TestItem = { id: number; title: string; canSend: boolean };

export default function TestPicker({ items }: { items: TestItem[] }) {
  const [open, setOpen] = useState<TestItem | null>(null);
  return (
    <>
      {items.map((t) => (
        <button
          key={t.id}
          className="mat"
          onClick={() => setOpen(t)}
          style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", textAlign: "left", cursor: "pointer", border: 0, color: "var(--text)" }}
        >
          <span style={{ width: 44, height: 44, borderRadius: 14, background: "var(--accent-soft)", display: "grid", placeItems: "center", flex: "none" }}><AssistantIcon size={28} /></span>
          <span style={{ flex: 1, minWidth: 0, fontWeight: 600, overflowWrap: "anywhere" }}>{t.title}</span>
          <span style={{ color: "var(--muted)", fontSize: 22 }}>›</span>
        </button>
      ))}
      {open && <StartSheet id={open.id} title={open.title} canSend={open.canSend} onClose={() => setOpen(null)} />}
    </>
  );
}
