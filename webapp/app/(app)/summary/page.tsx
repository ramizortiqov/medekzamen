import type { Metadata } from "next";
import Link from "next/link";
import CourseTabs from "@/components/CourseTabs";
import { requireUser } from "@/lib/session";
import { MAX_COURSE_FOR_SUMMARY, SUMMARY_SECTIONS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Итог" };

export default async function Summary({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const u = await requireUser();
  const max = Math.min(u.course, MAX_COURSE_FOR_SUMMARY);
  if (u.course > MAX_COURSE_FOR_SUMMARY) {
    return (
      <>
        <h1>Итог</h1>
        <div className="empty"><div className="big">🎓</div>Раздел «Итог» доступен для 1–{MAX_COURSE_FOR_SUMMARY} курсов.</div>
      </>
    );
  }
  const sp = await searchParams;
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
        {Array.from({ length: SUMMARY_SECTIONS }, (_, i) => i + 1).map((s) => (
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
