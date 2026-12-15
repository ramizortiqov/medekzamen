"use client";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Question } from "@/lib/testparser";

type Answer = { picked: number[]; correct: boolean };

export default function TestRunner({ title, total, questions }: { title: string; total: number; questions: Question[] }) {
  const router = useRouter();
  const [set, setSet] = useState<Question[]>(questions);
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number[]>([]);
  const [revealed, setRevealed] = useState(false);
  const [answers, setAnswers] = useState<Answer[]>([]);
  const [done, setDone] = useState(false);

  const q = set[i];
  const multi = useMemo(() => (q ? q.options.filter((o) => o.ok).length > 1 : false), [q]);
  const correctCount = answers.filter((a) => a.correct).length;

  function reveal(sel: number[]) {
    const ok = q.options.every((o, k) => o.ok === sel.includes(k));
    setAnswers((a) => [...a, { picked: sel, correct: ok }]);
    setRevealed(true);
  }
  function tap(k: number) {
    if (revealed) return;
    if (multi) setPicked((p) => (p.includes(k) ? p.filter((x) => x !== k) : [...p, k]));
    else {
      setPicked([k]);
      reveal([k]);
    }
  }
  function next() {
    if (i + 1 >= set.length) return setDone(true);
    setI(i + 1);
    setPicked([]);
    setRevealed(false);
  }
  function restart(qs: Question[]) {
    setSet(qs);
    setI(0);
    setPicked([]);
    setRevealed(false);
    setAnswers([]);
    setDone(false);
  }

  if (done) {
    const pct = Math.round((correctCount / set.length) * 100);
    const wrong = set.map((qq, k) => ({ qq, a: answers[k] })).filter((x) => x.a && !x.a.correct);
    const color = pct >= 80 ? "var(--ok)" : pct >= 50 ? "#f5a524" : "var(--danger)";
    return (
      <>
        <div className="page-head"><h1 style={{ fontSize: 22 }}>Результат</h1></div>
        <div className="mat" style={{ textAlign: "center", padding: 24 }}>
          <div
            style={{
              width: 150, height: 150, borderRadius: "50%", margin: "0 auto 16px", display: "grid", placeItems: "center",
              background: `conic-gradient(${color} ${pct * 3.6}deg, var(--surface-2) 0)`,
            }}
          >
            <div style={{ width: 118, height: 118, borderRadius: "50%", background: "var(--surface)", display: "grid", placeItems: "center", fontSize: 34, fontWeight: 800 }}>
              {pct}%
            </div>
          </div>
          <div style={{ fontSize: 18, fontWeight: 650 }}>Правильных ответов: {correctCount} из {set.length}</div>
          <div style={{ color: "var(--muted)", fontSize: 14, marginTop: 4 }}>
            {pct >= 80 ? "Отличный результат! 🎉" : pct >= 50 ? "Неплохо, есть что повторить 👍" : "Стоит повторить материал 📚"}
          </div>
          <div className="actions" style={{ justifyContent: "center", marginTop: 18 }}>
            <button className="btn" onClick={() => router.refresh()}>🔁 Ещё раз</button>
            {wrong.length > 0 && (
              <button className="btn ghost" onClick={() => restart(wrong.map((w) => w.qq))}>Работа над ошибками ({wrong.length})</button>
            )}
            <button className="btn ghost" onClick={() => router.back()}>Закрыть</button>
          </div>
        </div>
        {wrong.length > 0 && <h2>Ошибки</h2>}
        {wrong.map(({ qq, a }, k) => (
          <div className="mat" key={k}>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>{qq.q}</div>
            {qq.options.map((o, j) => (
              <div key={j} style={{ fontSize: 14, padding: "2px 0", color: o.ok ? "var(--ok)" : a.picked.includes(j) ? "var(--danger)" : "var(--muted)" }}>
                {o.ok ? "✓" : a.picked.includes(j) ? "✗" : "•"} {o.t}
              </div>
            ))}
          </div>
        ))}
      </>
    );
  }

  return (
    <>
      <div className="page-head">
        <button className="back" onClick={() => (answers.length === 0 || confirm("Выйти из теста? Прогресс будет потерян.")) && router.back()} aria-label="Выйти">✕</button>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
          <div className="sub">Вопрос {i + 1} из {set.length} · верно {correctCount}{set.length < total ? ` · в базе ${total}` : ""}</div>
        </div>
      </div>
      <div style={{ height: 6, borderRadius: 6, background: "var(--surface-2)", marginBottom: 18, overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(i / set.length) * 100}%`, background: "linear-gradient(90deg,var(--accent),var(--accent-2))", transition: "width .25s" }} />
      </div>
      <div className="mat" style={{ fontSize: 17, fontWeight: 600, lineHeight: 1.4 }}>
        {q.q}
        {multi && <div style={{ color: "var(--muted)", fontSize: 13, fontWeight: 500, marginTop: 6 }}>Выберите все правильные варианты</div>}
      </div>
      {q.options.map((o, k) => {
        const sel = picked.includes(k);
        let bg = "var(--surface)", border = "var(--line)";
        if (revealed) {
          if (o.ok) { bg = "rgba(23,166,115,.14)"; border = "var(--ok)"; }
          else if (sel) { bg = "rgba(229,72,77,.14)"; border = "var(--danger)"; }
        } else if (sel) { bg = "var(--accent-soft)"; border = "var(--accent)"; }
        return (
          <button
            key={k}
            onClick={() => tap(k)}
            style={{ display: "block", width: "100%", textAlign: "left", padding: "14px 16px", marginBottom: 10, borderRadius: 16, border: `1.5px solid ${border}`, background: bg, cursor: revealed ? "default" : "pointer", fontSize: 15, lineHeight: 1.4 }}
          >
            {revealed && o.ok ? "✓ " : revealed && sel ? "✗ " : ""}{o.t}
          </button>
        );
      })}
      <div className="nav" style={{ padding: "12px 16px calc(12px + env(safe-area-inset-bottom))" }}>
        <div className="nav-in" style={{ display: "block" }}>
          {revealed ? (
            <button className="btn" style={{ width: "100%", padding: 14 }} onClick={next}>{i + 1 >= set.length ? "Завершить" : "Далее →"}</button>
          ) : multi ? (
            <button className="btn" style={{ width: "100%", padding: 14 }} disabled={picked.length === 0} onClick={() => reveal(picked)}>Ответить</button>
          ) : (
            <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13 }}>Выберите вариант ответа</div>
          )}
        </div>
      </div>
    </>
  );
}
