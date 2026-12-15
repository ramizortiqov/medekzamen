"use client";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";

/** Тонкая полоска вверху экрана: появляется сразу после нажатия на ссылку и исчезает, когда страница открылась. */
export default function NavProgress() {
  const path = usePathname();
  const search = useSearchParams().toString();
  const [on, setOn] = useState(false);

  useEffect(() => setOn(false), [path, search]);

  useEffect(() => {
    const click = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey) return;
      const a = (e.target as HTMLElement).closest?.("a");
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return;
      const u = new URL(a.href, location.href);
      if (u.origin !== location.origin) return;
      if (u.pathname + u.search === location.pathname + location.search) return;
      setOn(true);
      setTimeout(() => setOn(false), 8000);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, []);

  return on ? <div className="navbar-progress" /> : null;
}
