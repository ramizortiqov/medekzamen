import Link from "next/link";
import { requireUser } from "@/lib/session";
import { FACULTIES, GROUPS, MAX_COURSE_FOR_SUMMARY } from "@/lib/catalog";

export default async function Home() {
  const u = await requireUser();
  const name = (u.full_name ?? "").split(" ")[0] || "студент";
  const cards = [
    { href: "/exam", i: "📚", t: "Экзамены", s: "Вопросы и билеты" },
    { href: "/materials?type=lecture", i: "📖", t: "Лекции", s: "Лекции + темплан" },
    { href: "/materials?type=practice", i: "🔬", t: "Практика", s: "Практические занятия" },
    { href: "/materials?type=video", i: "🎥", t: "Видео", s: "Видеоматериалы" },
    ...(u.course <= MAX_COURSE_FOR_SUMMARY ? [{ href: "/summary", i: "📋", t: "Итог", s: "Итоговые разделы" }] : []),
    { href: "/me", i: "👤", t: "Профиль", s: "Данные и выход" },
  ];
  return (
    <>
      <section className="hero">
        <h1>Привет, {name} 👋</h1>
        <p>Всё для подготовки к экзаменам — в одном месте.</p>
        <div className="chips">
          <span className="chip">{u.course} курс</span>
          {u.faculty && <span className="chip">{FACULTIES[u.faculty] ?? u.faculty}</span>}
          <span className="chip">{GROUPS[u.group_lang] ?? u.group_lang}</span>
        </div>
      </section>
      <h2>Разделы</h2>
      <div className="grid">
        {cards.map((c) => (
          <Link key={c.href} href={c.href} className="card" prefetch>
            <span className="ico">{c.i}</span>
            <span className="t">{c.t}</span>
            <span className="s">{c.s}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
