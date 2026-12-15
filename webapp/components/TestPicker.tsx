"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";

export type TestItem = { id: number; title: string };

export default function TestPicker({ items }: { items: TestItem[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<number | null>(null);
  return (
    <>
      {items.map((t) => (
        <div className="mat" key={t.id}>
          <button
            onClick={() => setOpen(open === t.id ? null : t.id)}
            style={{ display: "flex", alignItems: "center", gap: 12, width: "100%", background: "none", border: 0, padding: 0, textAlign: "left", cursor: "pointer" }}
          >
            <span className="ico" style={{ width: 44, height: 44, borderRadius: 14, background: "var(--accent-soft)", display: "grid", placeItems: "center", fontSize: 22, flex: "none" }}>🧪</span>
            <span style={{ flex: 1, minWidth: 0, fontWeight: 600, overflowWrap: "anywhere" }}>{t.title}</span>
            <span style={{ color: "var(--muted)", fontSize: 20 }}>{open === t.id ? "▴" : "▾"}</span>
          </button>
          {open === t.id && (
            <div style={{ marginTop: 12, padding: 14, borderRadius: 16, background: "var(--surface-2)" }}>
              <div style={{ fontWeight: 600, marginBottom: 10 }}>Сколько вопросов?</div>
              <div className="actions" style={{ marginTop: 0 }}>
                {["10", "25", "50", "all"].map((n) => (
                  <button key={n} className="btn sm" onClick={() => router.push(`/test/${t.id}?n=${n}`)}>
                    {n === "all" ? "Все" : n}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      ))}
    </>
  );
}
