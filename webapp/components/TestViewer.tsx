"use client";
import { useRouter } from "next/navigation";
import { memo, useCallback, useEffect, useState } from "react";
import type { Question } from "@/lib/testparser";
import FastScroll from "./FastScroll";
import { IconHeart } from "./icons";

/** Просмотр теста: все вопросы по порядку файла, правильные ответы подсвечены. */
export default function TestViewer({ id, title, questions }: { id: number; title: string; questions: Question[] }) {
  const router = useRouter();
  const key = `fav:${id}`;
  const [fav, setFav] = useState<Set<string>>(new Set());
  const [onlyFav, setOnlyFav] = useState(false);

  // Избранное хранится на устройстве; в приватном режиме localStorage может быть недоступен.
  useEffect(() => {
    try {
      const v: unknown = JSON.parse(localStorage.getItem(key) ?? "[]");
      if (Array.isArray(v)) setFav(new Set(v.filter((x) => typeof x === "string")));
    } catch { /* без сохранения */ }
  }, [key]);

  const toggle = useCallback((q: string) => {
    setFav((f) => {
      const n = new Set(f);
      if (!n.delete(q)) n.add(q);
      try { localStorage.setItem(key, JSON.stringify([...n])); } catch { /* без сохранения */ }
      return n;
    });
  }, [key]);

  const favCount = questions.filter((q) => fav.has(q.q)).length;
  const tab = (on: boolean, label: string, fn: () => void) => (
    <button className={on ? "on" : ""} aria-pressed={on} onClick={() => { fn(); window.scrollTo(0, 0); }}>{label}</button>
  );

  return (
    <main className="shell" style={{ paddingBottom: "calc(32px + env(safe-area-inset-bottom))" }}>
      <div className="viewer-top">
        <div className="page-head" style={{ marginBottom: 12 }}>
          <button className="back" style={{ border: 0, cursor: "pointer" }} onClick={() => router.back()} aria-label="Назад">‹</button>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div className="sub" style={{ marginTop: 0 }}>Просмотр теста</div>
            <h1 style={{ fontSize: 18, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</h1>
          </div>
        </div>
        <div className="seg" style={{ marginBottom: 0 }}>
          {tab(!onlyFav, `Все · ${questions.length}`, () => setOnlyFav(false))}
          {tab(onlyFav, `Избранные · ${favCount}`, () => setOnlyFav(true))}
        </div>
      </div>
      {onlyFav && favCount === 0 && (
        <div className="empty"><div className="big">♡</div>Нажмите на сердечко у вопроса, и он появится здесь</div>
      )}
      {questions.map((q, i) =>
        onlyFav && !fav.has(q.q) ? null : <Item key={i} n={i + 1} q={q} fav={fav.has(q.q)} toggle={toggle} />,
      )}
      <FastScroll selector=".vq" count={onlyFav ? favCount : questions.length} />
    </main>
  );
}

const Item = memo(function Item({ n, q, fav, toggle }: { n: number; q: Question; fav: boolean; toggle: (q: string) => void }) {
  return (
    <section className="vq" data-n={n}>
      <div className="vq-head">
        <div className="vq-q"><span className="vq-n">#{n}</span> {q.q.replace(/^\d{1,4}[.)]\s+/, "")}</div>
        <button
          className="vq-fav"
          aria-label={fav ? "Убрать из избранного" : "В избранное"}
          aria-pressed={fav}
          style={{ color: fav ? "var(--danger)" : "var(--muted)" }}
          onClick={() => toggle(q.q)}
        >
          <IconHeart filled={fav} />
        </button>
      </div>
      {q.options.map((o, k) => (
        <div key={k} className={o.ok ? "vq-o ok" : "vq-o"}>
          {o.t}
          {o.ok && <span className="vq-ok" role="img" aria-label="Правильный ответ">✓</span>}
        </div>
      ))}
    </section>
  );
});
