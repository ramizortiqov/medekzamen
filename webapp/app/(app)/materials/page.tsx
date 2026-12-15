import type { Metadata } from "next";
import Link from "next/link";
import SubjectList from "@/components/SubjectList";
import CourseTabs from "@/components/CourseTabs";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { getSubjects } from "@/lib/data";
import { IconBook, IconFlask, IconVideo } from "@/components/icons";
import { GROUPS, MATERIAL_TYPES, splitEmoji } from "@/lib/catalog";

export const metadata: Metadata = { title: "Материалы" };

export default async function Materials({
  searchParams,
}: {
  searchParams: Promise<{ type?: string; course?: string; g?: string }>;
}) {
  const u = await requireUser();
  const sp = await searchParams;
  const admin = isAdmin(u.user_id);
  const type = sp.type && sp.type in MATERIAL_TYPES ? sp.type : "lecture";
  const course = Math.min(Math.max(Number(sp.course) || u.course, 1), admin ? 6 : u.course);
  // Материалы общие для всех факультетов; админ выбирает только язык (как в боте).
  const grp = admin ? (sp.g && sp.g in GROUPS ? sp.g : u.group_lang in GROUPS ? u.group_lang : "ru") : u.group_lang;
  const adm = admin ? `&g=${grp}` : "";

  const subjects = await getSubjects(type, "all", course, grp);
  const items = subjects.map((s) => {
    const { emoji, title } = splitEmoji(s.name);
    return {
      emoji,
      title,
      href: `/t/${encodeURIComponent(s.tag)}?k=materials&t=${type}&c=${course}${adm}&n=${encodeURIComponent(title)}`,
    };
  });

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Материалы</h1>
          <div className="sub">
            {admin && "👑 "}{MATERIAL_TYPES[type].title} · {course} курс{admin ? ` · ${GROUPS[grp]}` : ""}
          </div>
        </div>
      </div>
      <div className="seg">
        {Object.entries(MATERIAL_TYPES).map(([k, v]) => (
          <Link key={k} href={`/materials?type=${k}&course=${course}${adm}`} className={k === type ? "on" : ""} replace>
            <span style={{ display: "inline-flex", alignItems: "center", gap: 6 }}>{k === "lecture" ? <IconBook size={16} /> : k === "practice" ? <IconFlask size={16} /> : <IconVideo size={16} />}{v.title.split(" ")[0]}</span>
          </Link>
        ))}
      </div>
      {admin && (
        <div className="seg">
          {Object.entries(GROUPS).map(([k, v]) => (
            <Link key={k} href={`/materials?type=${type}&course=${course}&g=${k}`} className={k === grp ? "on" : ""} replace>{v}</Link>
          ))}
        </div>
      )}
      <CourseTabs base="/materials" current={course} max={admin ? 6 : u.course} extra={`type=${type}&${admin ? `g=${grp}&` : ""}`} />
      {items.length ? <SubjectList items={items} /> : <div className="empty"><div className="big">📭</div>Предметы пока не добавлены</div>}
    </>
  );
}
