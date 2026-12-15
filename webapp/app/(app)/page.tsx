import Link from "next/link";
import { requireUser } from "@/lib/session";
import AssistantIcon from "@/components/AssistantIcon";
import { IconBook, IconExam, IconFlask, IconUser, IconVideo } from "@/components/icons";
import { isAdmin } from "@/lib/admin";
import { FACULTIES, GROUPS, MAX_COURSE_FOR_SUMMARY } from "@/lib/catalog";

export default async function Home() {
  const u = await requireUser();
  const name = (u.full_name ?? "").split(/\s+/).find((w) => /\p{L}/u.test(w)) || "студент";
  const cards = [
    { href: "/exam", i: <IconExam size={24} />, t: "Экзамены", s: "Вопросы и билеты" },
    { href: "/materials?type=lecture", i: <IconBook size={24} />, t: "Лекции", s: "Лекции + темплан" },
    { href: "/materials?type=practice", i: <IconFlask size={24} />, t: "Практика", s: "Практические занятия" },
    { href: "/materials?type=video", i: <IconVideo size={24} />, t: "Видео", s: "Видеоматериалы" },
    { href: "/me", i: <IconUser size={24} />, t: "Профиль", s: "Данные и выход" },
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
      {u.course <= MAX_COURSE_FOR_SUMMARY || isAdmin(u.user_id) ? (
        <Link
          href="/tests"
          prefetch
          style={{
            display: "flex", alignItems: "center", gap: 16, marginTop: 16, padding: 18, borderRadius: 24, color: "var(--text)",
            background: "var(--surface)", boxShadow: "var(--shadow)", border: "1.5px solid var(--accent)",
          }}
        >
          <span style={{ width: 56, height: 56, borderRadius: 18, display: "grid", placeItems: "center", flex: "none", background: "#fff", boxShadow: "inset 0 0 0 1px rgba(0,0,0,.06)" }}><AssistantIcon size={38} /></span>
          <span style={{ flex: 1 }}>
            <span style={{ display: "block", fontWeight: 750, fontSize: 18 }}>Ассистент</span>
            <span style={{ display: "block", color: "var(--muted)", fontSize: 13 }}>Тесты и карточки по итогам · результат и процент</span>
          </span>
          <span style={{ fontSize: 22, color: "var(--accent)" }}>›</span>
        </Link>
      ) : null}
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
