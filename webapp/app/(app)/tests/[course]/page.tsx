import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { getMaterials } from "@/lib/data";
import { FACULTIES, GROUPS, MAX_COURSE_FOR_SUMMARY, SUMMARY_SECTIONS } from "@/lib/catalog";

export default async function TestCourse({
  params,
  searchParams,
}: {
  params: Promise<{ course: string }>;
  searchParams: Promise<{ f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const [{ course: cs }, sp] = await Promise.all([params, searchParams]);
  const course = Number(cs);
  const admin = isAdmin(u.user_id);
  const max = admin ? MAX_COURSE_FOR_SUMMARY : Math.min(u.course, MAX_COURSE_FOR_SUMMARY);
  if (!Number.isInteger(course) || course < 1 || course > max) notFound();

  const fac = admin && sp.f && sp.f in FACULTIES ? sp.f : u.faculty;
  const grp = admin && sp.g && sp.g in GROUPS ? sp.g : u.group_lang;
  const adm = admin ? `?f=${sp.f ?? ""}&g=${sp.g ?? ""}` : "";

  const sections = await Promise.all(
    Array.from({ length: SUMMARY_SECTIONS }, (_, i) => i + 1).map(async (s) => {
      const items = await getMaterials(`summary${course}.${s}`, admin ? null : course, grp, fac);
      return { s, n: items.filter((m) => /\.txt$/i.test(m.file_name ?? "")).length };
    }),
  );

  return (
    <>
      <div className="page-head">
        <Link href={`/tests${adm}`} className="back" replace aria-label="Назад">‹</Link>
        <div>
          <h1>{course} курс</h1>
          <div className="sub">Шаг 2 · выберите итог</div>
        </div>
      </div>
      <div className="grid">
        {sections.map(({ s, n }) => (
          <Link key={s} href={`/tests/${course}/${s}${adm}`} className="card" prefetch>
            <span className="ico">📋</span>
            <span className="t">Итог {course}.{s}</span>
            <span className="s">{n ? `${n} ${n === 1 ? "тест" : "тестов"}` : "пока нет тестов"}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
