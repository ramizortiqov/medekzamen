import type { Metadata } from "next";
import Link from "next/link";
import CourseTabs from "@/components/CourseTabs";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { FACULTIES, GROUPS, MAX_COURSE_FOR_SUMMARY, SUMMARY_SECTIONS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Итог" };

const sections = Array.from({ length: SUMMARY_SECTIONS }, (_, i) => i + 1);
const courses = Array.from({ length: MAX_COURSE_FOR_SUMMARY }, (_, i) => i + 1);

export default async function Summary({
  searchParams,
}: {
  searchParams: Promise<{ course?: string; f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const sp = await searchParams;

  // ---------- Админ: все итоги, все курсы, любой факультет и язык ----------
  if (isAdmin(u.user_id)) {
    const fac = sp.f && sp.f in FACULTIES ? sp.f : u.faculty && u.faculty in FACULTIES ? u.faculty : "tibbi";
    const grp = sp.g && sp.g in GROUPS ? sp.g : u.group_lang in GROUPS ? u.group_lang : "ru";
    return (
      <>
        <div className="page-head">
          <div>
            <h1>Итог</h1>
            <div className="sub">👑 Админ · все курсы</div>
          </div>
        </div>
        <div className="seg">
          {Object.entries(FACULTIES).map(([k, v]) => (
            <Link key={k} href={`/summary?f=${k}&g=${grp}`} className={k === fac ? "on" : ""} replace>{v}</Link>
          ))}
        </div>
        <div className="seg">
          {Object.entries(GROUPS).map(([k, v]) => (
            <Link key={k} href={`/summary?f=${fac}&g=${k}`} className={k === grp ? "on" : ""} replace>{v}</Link>
          ))}
        </div>
        {courses.map((c) => (
          <section key={c}>
            <h2>{c} курс</h2>
            <div className="grid">
              {sections.map((s) => (
                <Link
                  key={s}
                  href={`/t/${encodeURIComponent(`summary${c}.${s}`)}?k=summary&c=${c}&f=${fac}&g=${grp}&n=${encodeURIComponent(`Итог ${c}.${s}`)}`}
                  className="card"
                  prefetch
                >
                  <span className="ico">📋</span>
                  <span className="t">Раздел {s}</span>
                  <span className="s">Итог {c}.{s}</span>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </>
    );
  }

  // ---------- Студент ----------
  const max = Math.min(u.course, MAX_COURSE_FOR_SUMMARY);
  if (u.course > MAX_COURSE_FOR_SUMMARY) {
    return (
      <>
        <h1>Итог</h1>
        <div className="empty"><div className="big">🎓</div>Раздел «Итог» доступен для 1–{MAX_COURSE_FOR_SUMMARY} курсов.</div>
      </>
    );
  }
  const course = Math.min(Math.max(Number(sp.course) || max, 1), max);
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Итог</h1>
          <div className="sub">{course} курс</div>
        </div>
      </div>
      <CourseTabs base="/summary" current={course} max={max} />
      <div className="grid">
        {sections.map((s) => (
          <Link
            key={s}
            href={`/t/${encodeURIComponent(`summary${course}.${s}`)}?k=summary&c=${course}&n=${encodeURIComponent(`Итог ${course}.${s}`)}`}
            className="card"
            prefetch
          >
            <span className="ico">📋</span>
            <span className="t">Раздел {s}</span>
            <span className="s">Итог {course}.{s}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
