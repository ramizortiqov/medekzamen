import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { FACULTIES, GROUPS, MAX_COURSE_FOR_SUMMARY } from "@/lib/catalog";

export const metadata: Metadata = { title: "Тестирование" };

export default async function Tests({ searchParams }: { searchParams: Promise<{ f?: string; g?: string }> }) {
  const u = await requireUser();
  const sp = await searchParams;
  const admin = isAdmin(u.user_id);
  const max = admin ? MAX_COURSE_FOR_SUMMARY : Math.min(u.course, MAX_COURSE_FOR_SUMMARY);

  if (!admin && u.course > MAX_COURSE_FOR_SUMMARY) {
    return (
      <>
        <h1>Тестирование</h1>
        <div className="empty"><div className="big">🎓</div>Тесты доступны для 1–{MAX_COURSE_FOR_SUMMARY} курсов.</div>
      </>
    );
  }
  const fac = admin ? (sp.f && sp.f in FACULTIES ? sp.f : u.faculty && u.faculty in FACULTIES ? u.faculty : "tibbi") : null;
  const grp = admin ? (sp.g && sp.g in GROUPS ? sp.g : u.group_lang in GROUPS ? u.group_lang : "ru") : null;
  const adm = admin ? `?f=${fac}&g=${grp}` : "";

  return (
    <>
      <div className="page-head">
        <div>
          <h1>Тестирование</h1>
          <div className="sub">{admin ? "👑 Выберите курс" : "Шаг 1 · выберите курс"}</div>
        </div>
      </div>
      {admin && fac && grp && (
        <>
          <div className="seg">
            {Object.entries(FACULTIES).map(([k, v]) => (
              <Link key={k} href={`/tests?f=${k}&g=${grp}`} className={k === fac ? "on" : ""} replace>{v}</Link>
            ))}
          </div>
          <div className="seg">
            {Object.entries(GROUPS).map(([k, v]) => (
              <Link key={k} href={`/tests?f=${fac}&g=${k}`} className={k === grp ? "on" : ""} replace>{v}</Link>
            ))}
          </div>
        </>
      )}
      <div className="grid">
        {Array.from({ length: max }, (_, i) => i + 1).map((c) => (
          <Link key={c} href={`/tests/${c}${adm}`} className="card" prefetch>
            <span className="ico">🎓</span>
            <span className="t">{c} курс</span>
            <span className="s">Итоги {c}.1 – {c}.4</span>
          </Link>
        ))}
      </div>
    </>
  );
}
