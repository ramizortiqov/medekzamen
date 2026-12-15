"use client";
import Link from "next/link";
import { useMemo, useState } from "react";

export type Item = { href: string; emoji: string; title: string };

export default function SubjectList({ items }: { items: Item[] }) {
  const [q, setQ] = useState("");
  const shown = useMemo(() => {
    const s = q.trim().toLowerCase();
    return s ? items.filter((i) => i.title.toLowerCase().includes(s)) : items;
  }, [q, items]);

  return (
    <>
      {items.length > 6 && (
        <input
          className="search"
          type="search"
          placeholder="Найти предмет…"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      )}
      {shown.length === 0 ? (
        <div className="empty">
          <div className="big">🔍</div>
          Ничего не найдено
        </div>
      ) : (
        <div className="grid auto">
          {shown.map((i) => (
            <Link key={i.href} href={i.href} className="card" prefetch>
              <span className="ico">{i.emoji}</span>
              <span className="t">{i.title}</span>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
