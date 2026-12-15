import type { Metadata } from "next";
import SubjectList from "@/components/SubjectList";
import CourseTabs from "@/components/CourseTabs";
import { requireUser } from "@/lib/session";
import { getSubjects } from "@/lib/data";
import { FACULTIES, splitEmoji } from "@/lib/catalog";

export const metadata: Metadata = { title: "Экзамены" };

export default async function Exam({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const course = Math.min(Math.max(Number(sp.course) || u.course, 1), u.course);

  if (!u.faculty) {
    return <div className="notice err">Факультет не указан. Откройте бота и выберите факультет командой /start.</div>;
  }
  const subjects = await getSubjects("exam", u.faculty, course, u.group_lang);
  const items = subjects.map((s) => {
    const { emoji, title } = splitEmoji(s.name);
    return { emoji, title, href: `/t/${encodeURIComponent(s.tag)}?k=exam&c=${course}&n=${encodeURIComponent(title)}` };
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Экзамены</h1>
          <div className="sub">{FACULTIES[u.faculty] ?? u.faculty} · {course} курс</div>
        </div>
      </div>
      <CourseTabs base="/exam" current={course} max={u.course} />
      {items.length ? <SubjectList items={items} /> : <div className="empty"><div className="big">📭</div>Предметы пока не добавлены</div>}
    </>
  );
}
