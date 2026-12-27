import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { FACULTIES, GROUPS, getTestKind } from "@/lib/catalog";

export const metadata: Metadata = { title: "Ассистент" };

export default async function TestKindPage({
  params,
  searchParams,
}: {
  params: Promise<{ kind: string }>;
  searchParams: Promise<{ f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const [{ kind }, sp] = await Promise.all([params, searchParams]);
  const k = getTestKind(kind);
  if (!k) notFound();
  const admin = isAdmin(u.user_id);
  const max = admin ? k.maxCourse : Math.min(u.course, k.maxCourse);

  if (!admin && u.course > k.maxCourse) {
    return (
      <>
        <div className="page-head">
          <Link href="/tests" className="back" replace aria-label="Назад">‹</Link>
          <h1>{k.title}</h1>
        </div>
        <div className="empty"><div className="big">🎓</div>{k.title} доступен для 1–{k.maxCourse} курсов.</div>
      </>
    );
  }
  const fac = admin ? (sp.f && sp.f in FACULTIES ? sp.f : u.faculty && u.faculty in FACULTIES ? u.faculty : "tibbi") : null;
  const grp = admin ? (sp.g && sp.g in GROUPS ? sp.g : u.group_lang in GROUPS ? u.group_lang : "ru") : null;
  const adm = admin ? `?f=${fac}&g=${grp}` : "";

  return (
    <>
      <div className="page-head">
        <Link href="/tests" className="back" replace aria-label="Назад">‹</Link>
        <div>
          <h1>{k.title}</h1>
          <div className="sub">{admin ? "👑 Выберите курс" : "Шаг 2 · выберите курс"}</div>
        </div>
      </div>
      {admin && fac && grp && (
        <>
          <div className="seg">
            {Object.entries(FACULTIES).map(([id, v]) => (
              <Link key={id} href={`/tests/${kind}?f=${id}&g=${grp}`} className={id === fac ? "on" : ""} replace>{v}</Link>
            ))}
          </div>
          <div className="seg">
            {Object.entries(GROUPS).map(([id, v]) => (
              <Link key={id} href={`/tests/${kind}?f=${fac}&g=${id}`} className={id === grp ? "on" : ""} replace>{v}</Link>
            ))}
          </div>
        </>
      )}
      <div className="grid">
        {Array.from({ length: max }, (_, i) => i + 1).map((c) => (
          <Link key={c} href={`/tests/${kind}/${c}${adm}`} className="card" prefetch>
            <span className="ico">🎓</span>
            <span className="t">{c} курс</span>
            <span className="s">{k.hint(c)}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
