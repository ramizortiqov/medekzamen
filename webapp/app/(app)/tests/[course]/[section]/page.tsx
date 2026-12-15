import Link from "next/link";
import { notFound } from "next/navigation";
import TestPicker from "@/components/TestPicker";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { getMaterials } from "@/lib/data";
import { FACULTIES, GROUPS, MAX_COURSE_FOR_SUMMARY, SUMMARY_SECTIONS } from "@/lib/catalog";

export default async function TestSection({
  params,
  searchParams,
}: {
  params: Promise<{ course: string; section: string }>;
  searchParams: Promise<{ f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const [{ course: cs, section: ss }, sp] = await Promise.all([params, searchParams]);
  const course = Number(cs);
  const section = Number(ss);
  const admin = isAdmin(u.user_id);
  const max = admin ? MAX_COURSE_FOR_SUMMARY : Math.min(u.course, MAX_COURSE_FOR_SUMMARY);
  if (!Number.isInteger(course) || course < 1 || course > max || !Number.isInteger(section) || section < 1 || section > SUMMARY_SECTIONS) notFound();

  const fac = admin && sp.f && sp.f in FACULTIES ? sp.f : u.faculty;
  const grp = admin && sp.g && sp.g in GROUPS ? sp.g : u.group_lang;
  const adm = admin ? `?f=${sp.f ?? ""}&g=${sp.g ?? ""}` : "";

  const items = (await getMaterials(`summary${course}.${section}`, admin ? null : course, grp, fac))
    .filter((m) => /\.txt$/i.test(m.file_name ?? ""))
    .map((m) => ({ id: m.id, title: (m.file_name ?? "Тест").replace(/\.txt$/i, ""), canSend: !!m.file_id }));

  return (
    <>
      <div className="page-head">
        <Link href={`/tests/${course}${adm}`} className="back" replace aria-label="Назад">‹</Link>
        <div>
          <h1>Итог {course}.{section}</h1>
          <div className="sub">Шаг 3 · выберите предмет</div>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="empty"><div className="big">📭</div>В этом итоге пока нет тестов</div>
      ) : (
        <TestPicker items={items} />
      )}
    </>
  );
}
