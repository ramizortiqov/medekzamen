import type { Metadata } from "next";
import Link from "next/link";
import SubjectList from "@/components/SubjectList";
import CourseTabs from "@/components/CourseTabs";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { getSubjects } from "@/lib/data";
import { FACULTIES, GROUPS, splitEmoji } from "@/lib/catalog";

export const metadata: Metadata = { title: "Экзамены" };

export default async function Exam({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const sp = await searchParams;
  const admin = isAdmin(u.user_id);

  // Админ: любой курс 1–6, любой факультет и язык (как в админ-меню бота).
  const course = Math.min(Math.max(Number(sp.course) || u.course, 1), admin ? 6 : u.course);
  const fac = admin
    ? sp.f && sp.f in FACULTIES ? sp.f : u.faculty && u.faculty in FACULTIES ? u.faculty : "tibbi"
    : u.faculty;
  const grp = admin ? (sp.g && sp.g in GROUPS ? sp.g : u.group_lang in GROUPS ? u.group_lang : "ru") : u.group_lang;

  if (!fac) {
    return <div className="notice err">Факультет не указан. Откройте бота и выберите факультет командой /start.</div>;
  }
  const subjects = await getSubjects("exam", fac, course, grp);
  const adm = admin ? `&f=${fac}&g=${grp}` : "";
  const items = subjects.map((s) => {
    const { emoji, title } = splitEmoji(s.name);
    return { emoji, title, href: `/t/${encodeURIComponent(s.tag)}?k=exam&c=${course}${adm}&n=${encodeURIComponent(title)}` };
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Экзамены</h1>
          <div className="sub">
            {admin && "👑 "}{FACULTIES[fac] ?? fac} · {course} курс{admin ? ` · ${GROUPS[grp]}` : ""}
          </div>
        </div>
      </div>
      {admin && (
        <>
          <div className="seg">
            {Object.entries(FACULTIES).map(([k, v]) => (
              <Link key={k} href={`/exam?course=${course}&f=${k}&g=${grp}`} className={k === fac ? "on" : ""} replace>{v}</Link>
            ))}
          </div>
          <div className="seg">
            {Object.entries(GROUPS).map(([k, v]) => (
              <Link key={k} href={`/exam?course=${course}&f=${fac}&g=${k}`} className={k === grp ? "on" : ""} replace>{v}</Link>
            ))}
          </div>
        </>
      )}
      <CourseTabs base="/exam" current={course} max={admin ? 6 : u.course} extra={admin ? `f=${fac}&g=${grp}&` : ""} />
      {items.length ? <SubjectList items={items} /> : <div className="empty"><div className="big">📭</div>Предметы пока не добавлены</div>}
    </>
  );
}
