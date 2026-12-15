"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import AssistantIcon from "./AssistantIcon";
import { IconHome, IconUser } from "./icons";

const ITEMS: { href: string; i: React.ReactNode; t: string }[] = [
  { href: "/", i: <IconHome size={24} />, t: "Главная" },
  { href: "/tests", i: <AssistantIcon size={24} color="currentColor" />, t: "Ассистент" },
  { href: "/me", i: <IconUser size={24} />, t: "Профиль" },
];

export default function Nav() {
  const path = usePathname();
  return (
    <nav className="nav" aria-label="Навигация">
      <div className="nav-in">
        {ITEMS.map((it) => {
          const on = it.href === "/" ? path === "/" : path.startsWith(it.href);
          return (
            <Link key={it.href} href={it.href} className={on ? "on" : ""} prefetch>
              <span className="i">{it.i}</span>
              {it.t}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
