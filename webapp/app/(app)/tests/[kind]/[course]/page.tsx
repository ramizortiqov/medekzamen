import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { getMaterials } from "@/lib/data";
import { FACULTIES, GROUPS, getTestKind } from "@/lib/catalog";

export default async function TestCourse({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string; course: string }>;
  searchParams: Promise<{ f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const [{ kind, course: cs }, sp] = await Promise.all([params, searchParams]);
  const k = getTestKind(kind);
  if (!k) notFound();
  const course = Number(cs);
  const admin = isAdmin(u.user_id);
  const max = admin ? k.maxCourse : Math.min(u.course, k.maxCourse);
  if (!Number.isInteger(course) || course < 1 || course > max) notFound();

  const fac = admin && sp.f && sp.f in FACULTIES ? sp.f : u.faculty;
  const grp = admin && sp.g && sp.g in GROUPS ? sp.g : u.group_lang;
  const adm = admin ? `?f=${sp.f ?? ""}&g=${sp.g ?? ""}` : "";

  const sections = await Promise.all(
    k.sections(course).map(async (name, i) => {
      const s = i + 1;
      const items = await getMaterials(`${k.tag}${course}.${s}`, admin ? null : course, grp, fac);
      return { s, name, n: items.filter((m) => /\.txt$/i.test(m.file_name ?? "")).length };
    }),
  );

  return (
    <>
      <div className="page-head">
        <Link href={`/tests/${kind}${adm}`} className="back" replace aria-label="Назад">‹</Link>
        <div>
          <h1>{k.title} · {course} курс</h1>
          <div className="sub">Шаг 3 · {k.pick}</div>
        </div>
      </div>
      <div className="grid">
        {sections.map(({ s, name, n }) => (
          <Link key={s} href={`/tests/${kind}/${course}/${s}${adm}`} className="card" prefetch>
            <span className="ico">{k.icon}</span>
            <span className="t">{name}</span>
            <span className="s">{n ? `${n} ${n === 1 ? "тест" : "тестов"}` : "пока нет тестов"}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
