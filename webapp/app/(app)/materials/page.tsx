import type { Metadata } from "next";
import Link from "next/link";
import SubjectList from "@/components/SubjectList";
import CourseTabs from "@/components/CourseTabs";
import { requireUser } from "@/lib/session";
import { getSubjects } from "@/lib/data";
import { MATERIAL_TYPES, splitEmoji } from "@/lib/catalog";

export const metadata: Metadata = { title: "Материалы" };

export default async function Materials({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; course?: string }>;
}) {
  const u = await requireUser();
  const sp = await searchParams;
  const type = sp.type && sp.type in MATERIAL_TYPES ? sp.type : "lecture";
  const course = Math.min(Math.max(Number(sp.course) || u.course, 1), u.course);

  const subjects = await getSubjects(type, "all", course, u.group_lang);
  const items = subjects.map((s) => {
    const { emoji, title } = splitEmoji(s.name);
    return {
      emoji,
      title,
      href: `/t/${encodeURIComponent(s.tag)}?k=materials&t=${type}&c=${course}&n=${encodeURIComponent(title)}`,
    };
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Материалы</h1>
          <div className="sub">{MATERIAL_TYPES[type].title} · {course} курс</div>
        </div>
      </div>
      <div className="seg">
        {Object.entries(MATERIAL_TYPES).map(([k, v]) => (
          <Link key={k} href={`/materials?type=${k}&course=${course}`} className={k === type ? "on" : ""} replace>
            {v.icon} {v.title.split(" ")[0]}
          </Link>
        ))}
      </div>
      <CourseTabs base="/materials" current={course} max={u.course} extra={`type=${type}&`} />
      {items.length ? <SubjectList items={items} /> : <div className="empty"><div className="big">📭</div>Предметы пока не добавлены</div>}
    </>
  );
}
