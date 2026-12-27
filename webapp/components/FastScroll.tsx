"use client";
import { useEffect, useRef, useState } from "react";

/**
 * Бегунок быстрой прокрутки: тянем — переходим к вопросу, рядом виден его номер.
 * Работает по номерам, а не по пикселям: высота ещё не показанных вопросов приблизительная.
 */
export default function FastScroll({ selector, count }: { selector: string; count: number }) {
  const [pos, setPos] = useState(0); // 0..1
  const [label, setLabel] = useState("");
  const [drag, setDrag] = useState(false);
  const track = useRef<HTMLDivElement>(null);
  const dragging = useRef(false);
  const grab = useRef(0);
  const frame = useRef(0);

  useEffect(() => {
    let raf = 0;
    const sync = () => {
      raf = 0;
      if (dragging.current) return;
      const els = document.querySelectorAll<HTMLElement>(selector);
      if (!els.length) return;
      const top = track.current?.getBoundingClientRect().top ?? 0;
      let lo = 0, hi = els.length - 1;
      while (lo < hi) {
        const mid = (lo + hi) >> 1;
        if (els[mid].getBoundingClientRect().bottom > top) hi = mid;
        else lo = mid + 1;
      }
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
      setPos(window.scrollY <= 0 ? 0 : end ? 1 : lo / Math.max(els.length - 1, 1));
    };
    const on = () => { raf ||= requestAnimationFrame(sync); };
    on();
    window.addEventListener("scroll", on, { passive: true });
    window.addEventListener("resize", on);
    return () => {
      cancelAnimationFrame(raf);
      cancelAnimationFrame(frame.current);
      window.removeEventListener("scroll", on);
      window.removeEventListener("resize", on);
    };
  }, [selector, count]);

  function move(y: number) {
    const r = track.current!.getBoundingClientRect();
    const p = Math.min(Math.max((y - grab.current - r.top) / (r.height - THUMB), 0), 1);
    const els = document.querySelectorAll<HTMLElement>(selector);
    const el = els[Math.round(p * (els.length - 1))];
    if (!el) return;
    setPos(p);
    setLabel(el.dataset.n ?? "");
    cancelAnimationFrame(frame.current);
    el.scrollIntoView({ block: "start" });
    // После показа реальная высота соседей уточняется — выравниваем ещё раз.
    frame.current = requestAnimationFrame(() => el.scrollIntoView({ block: "start" }));
  }
  const stop = () => { dragging.current = false; setDrag(false); };

  if (count < 8) return null;
  return (
    <div ref={track} className="fs" aria-hidden="true">
      <div
        className={drag ? "fs-thumb on" : "fs-thumb"}
        style={{ height: THUMB, top: `calc((100% - ${THUMB}px) * ${pos})` }}
        onPointerDown={(e) => {
          e.preventDefault();
          e.currentTarget.setPointerCapture(e.pointerId);
          grab.current = e.clientY - e.currentTarget.getBoundingClientRect().top;
          dragging.current = true;
          setDrag(true);
          move(e.clientY);
        }}
        onPointerMove={(e) => dragging.current && move(e.clientY)}
        onPointerUp={stop}
        onPointerCancel={stop}
      >
        <span className="fs-bar" />
        {drag && <span className="fs-label">#{label}</span>}
      </div>
    </div>
  );
}
const THUMB = 56;
