"use client";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";

type Card = { q: string; a: string[] };

export default function CardsRunner({ title, cards }: { title: string; cards: Card[] }) {
  const router = useRouter();
  const [deck, setDeck] = useState<Card[]>(cards);
  const [i, setI] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [res, setRes] = useState<boolean[]>([]);
  const [fav, setFav] = useState<Set<string>>(new Set());
  const [dx, setDx] = useState(0);
  const [fly, setFly] = useState<0 | 1 | -1>(0);
  const start = useRef<{ x: number; moved: boolean } | null>(null);

  const done = i >= deck.length;
  const know = res.filter(Boolean).length;
  const dont = res.length - know;
  const card = deck[i];

  function decide(ok: boolean) {
    if (fly) return;
    setFly(ok ? 1 : -1);
    setTimeout(() => {
      setRes((r) => [...r, ok]);
      setI((x) => x + 1);
      setFlipped(false);
      setDx(0);
      setFly(0);
    }, 180);
  }
  function undo() {
    if (i === 0 || fly) return;
    setRes((r) => r.slice(0, -1));
    setI((x) => x - 1);
    setFlipped(false);
  }
  function restart(next: Card[]) {
    setDeck(next);
    setI(0);
    setRes([]);
    setFlipped(false);
  }

  function onDown(e: React.PointerEvent) {
    start.current = { x: e.clientX, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  }
  function onMove(e: React.PointerEvent) {
    if (!start.current) return;
    const d = e.clientX - start.current.x;
    if (Math.abs(d) > 8) start.current.moved = true;
    setDx(d);
  }
  function onUp() {
    const s = start.current;
    start.current = null;
    if (!s) return;
    if (!s.moved) {
      setDx(0);
      return setFlipped((f) => !f);
    }
    if (dx > 90) decide(true);
    else if (dx < -90) decide(false);
    else setDx(0);
  }

  if (done) {
    const pct = Math.round((know / deck.length) * 100);
    const unknown = deck.filter((_, k) => res[k] === false);
    const favs = deck.filter((c) => fav.has(c.q));
    return (
      <main className="shell">
        <div className="page-head"><h1 style={{ fontSize: 22 }}>Карточки пройдены</h1></div>
        <div className="mat" style={{ textAlign: "center", padding: 24 }}>
          <div style={{ width: 150, height: 150, borderRadius: "50%", margin: "0 auto 16px", display: "grid", placeItems: "center", background: `conic-gradient(var(--ok) ${pct * 3.6}deg, var(--surface-2) 0)` }}>
            <div style={{ width: 118, height: 118, borderRadius: "50%", background: "var(--surface)", display: "grid", placeItems: "center", fontSize: 34, fontWeight: 800 }}>{pct}%</div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <span className="chip" style={{ background: "rgba(23,166,115,.15)", color: "var(--ok)" }}>✓ Знаю: {know}</span>
            <span className="chip" style={{ background: "rgba(229,72,77,.15)", color: "var(--danger)" }}>✕ Не знаю: {dont}</span>
          </div>
          <div className="actions" style={{ justifyContent: "center", marginTop: 18 }}>
            {unknown.length > 0 && <button className="btn" onClick={() => restart(unknown)}>Повторить «не знаю» ({unknown.length})</button>}
            {favs.length > 0 && <button className="btn ghost" onClick={() => restart(favs)}>♥ Избранные ({favs.length})</button>}
            <button className="btn ghost" onClick={() => router.refresh()}>🔁 Новая выборка</button>
            <button className="btn ghost" onClick={() => router.back()}>Закрыть</button>
          </div>
        </div>
      </main>
    );
  }

  const rot = (fly ? fly * 420 : dx) / 18;
  const tx = fly ? fly * 500 : dx;
  const tint = dx > 30 ? "rgba(23,166,115,.35)" : dx < -30 ? "rgba(229,72,77,.35)" : "var(--line)";
  const text = flipped ? card.a : [card.q];
  const long = text.join(" ").length > 140;

  return (
    <main style={{ maxWidth: 720, margin: "0 auto", padding: "16px 16px 24px", minHeight: "100dvh", display: "flex", flexDirection: "column" }}>
      <div className="page-head" style={{ marginBottom: 12 }}>
        <button className="back" onClick={() => (res.length === 0 || confirm("Выйти? Прогресс будет потерян.")) && router.back()} aria-label="Назад">←</button>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div className="sub" style={{ marginTop: 0 }}>Карточки</div>
          <div style={{ fontWeight: 700, fontSize: 18, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{title}</div>
        </div>
        <button className="back" onClick={() => router.refresh()} aria-label="Заново">↻</button>
      </div>

      <div style={{ height: 6, borderRadius: 6, background: "var(--surface-2)", overflow: "hidden" }}>
        <div style={{ height: "100%", width: `${(i / deck.length) * 100}%`, background: "var(--ok)", transition: "width .25s" }} />
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", margin: "12px 0" }}>
        <div style={{ fontSize: 18, fontWeight: 650 }}>{i + 1} / {deck.length}</div>
        <div style={{ display: "flex", gap: 8 }}>
          <span className="chip" style={{ background: "rgba(23,166,115,.15)", color: "var(--ok)" }}>✓ {know}</span>
          <span className="chip" style={{ background: "rgba(229,72,77,.15)", color: "var(--danger)" }}>✕ {dont}</span>
        </div>
      </div>

      <div style={{ flex: 1, display: "flex", alignItems: "center", minHeight: 320 }}>
        <div
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={() => { start.current = null; setDx(0); }}
          style={{
            position: "relative", width: "100%", height: "min(56dvh, 460px)", touchAction: "pan-y", userSelect: "none", cursor: "grab",
            transform: `translateX(${tx}px) rotate(${rot}deg)`, transition: start.current ? "none" : "transform .18s ease", opacity: fly ? 0 : 1,
          }}
        >
          <div
            style={{
              position: "absolute", inset: 0, borderRadius: 28, padding: 24, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              textAlign: "center", background: flipped ? "color-mix(in srgb, var(--ok) 18%, var(--surface))" : "var(--surface)",
              border: `2px solid ${flipped ? "var(--ok)" : tint}`, boxShadow: "var(--shadow)", transition: "background .2s",
            }}
          >
            <button
              aria-label="В избранное"
              onPointerDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); setFav((f) => { const n = new Set(f); n.has(card.q) ? n.delete(card.q) : n.add(card.q); return n; }); }}
              style={{ position: "absolute", top: 14, right: 16, background: "none", border: 0, fontSize: 26, cursor: "pointer", color: fav.has(card.q) ? "var(--danger)" : "var(--muted)" }}
            >
              {fav.has(card.q) ? "♥" : "♡"}
            </button>
            {flipped && <span className="chip" style={{ background: "rgba(23,166,115,.18)", color: "var(--ok)", marginBottom: 14, letterSpacing: ".1em" }}>ОТВЕТ</span>}
            <div style={{ fontSize: long ? 18 : 24, fontWeight: 650, lineHeight: 1.35, overflowWrap: "anywhere", maxHeight: "100%", overflowY: "auto" }}>
              {text.map((t, k) => <div key={k} style={{ marginTop: k ? 10 : 0 }}>{text.length > 1 && flipped ? "• " : ""}{t}</div>)}
            </div>
            <div style={{ position: "absolute", bottom: 14, color: "var(--muted)", fontSize: 14 }}>👆 Нажмите, чтобы перевернуть</div>
          </div>
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "center", alignItems: "flex-start", gap: 28, marginTop: 14 }}>
        <Round color="var(--danger)" label="Не знаю" onClick={() => decide(false)} big>✕</Round>
        <Round color="var(--muted)" label="Отменить" onClick={undo}>↺</Round>
        <Round color="var(--ok)" label="Знаю" onClick={() => decide(true)} big filled>✓</Round>
      </div>
      <div style={{ textAlign: "center", color: "var(--muted)", fontSize: 13, marginTop: 12 }}>Свайп вправо — знаю, влево — не знаю</div>
    </main>
  );
}

function Round({ children, color, label, onClick, big, filled }: { children: React.ReactNode; color: string; label: string; onClick: () => void; big?: boolean; filled?: boolean }) {
  const s = big ? 68 : 52;
  return (
    <div style={{ textAlign: "center", width: 84 }}>
      <button
        onClick={onClick}
        aria-label={label}
        style={{
          width: s, height: s, borderRadius: "50%", fontSize: big ? 30 : 24, cursor: "pointer", margin: big ? 0 : "8px 0 0",
          border: `2px solid ${color}`, color: filled ? "#fff" : color, background: filled ? color : "color-mix(in srgb, " + color + " 14%, transparent)",
        }}
      >
        {children}
      </button>
      <div style={{ fontSize: 14, marginTop: 6, color: "var(--muted)", fontWeight: 600 }}>{label}</div>
    </div>
  );
}
