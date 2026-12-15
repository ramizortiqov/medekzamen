import Link from "next/link";
import MaterialCard from "@/components/MaterialCard";
import { requireUser } from "@/lib/session";
import { getMaterials } from "@/lib/data";
import { isAdmin } from "@/lib/admin";
import { FACULTIES, GROUPS } from "@/lib/catalog";

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ k?: string; c?: string; n?: string; t?: string; f?: string; g?: string }>;
}) {
  const u = await requireUser();
  const [{ tag: raw }, sp] = await Promise.all([params, searchParams]);
  const tag = decodeURIComponent(raw);
  const kind = sp.k === "materials" || sp.k === "summary" ? sp.k : "exam";
  const admin = isAdmin(u.user_id);
  const course = admin
    ? Math.min(Math.max(Number(sp.c) || 1, 1), 6)
    : Math.min(Math.max(Number(sp.c) || u.course, 1), u.course);
  // Админ выбирает факультет и язык, как в боте; материалы ищутся по любому курсу.
  const group = admin && sp.g && sp.g in GROUPS ? sp.g : u.group_lang;
  const adminFaculty = admin && sp.f && sp.f in FACULTIES ? sp.f : null;
  // Для материалов бот не фильтрует по факультету, для экзамена/итога — фильтрует.
  const faculty = kind === "materials" ? null : (adminFaculty ?? u.faculty);

  const items = await getMaterials(tag, admin ? null : course, group, faculty);
  const back =
    kind === "materials"
      ? `/materials?type=${sp.t ?? "lecture"}&course=${course}${admin && sp.g ? `&g=${sp.g}` : ""}`
      : kind === "summary"
        ? admin ? `/summary?f=${sp.f ?? ""}&g=${sp.g ?? ""}` : `/summary?course=${course}`
        : `/exam?course=${course}${admin ? `&f=${sp.f ?? ""}&g=${sp.g ?? ""}` : ""}`;

  return (
    <>
      <div className="page-head">
        <Link href={back} className="back" aria-label="Назад" replace>‹</Link>
        <div>
          <h1 style={{ fontSize: 22 }}>{sp.n ?? "Материалы"}</h1>
          <div className="sub">{items.length ? `${items.length} шт.` : "пусто"}</div>
        </div>
      </div>
      {items.length === 0 ? (
        <div className="empty"><div className="big">📭</div>Для ваших параметров материалов пока нет</div>
      ) : (
        items.map((m) => <MaterialCard key={m.id} m={m} test={kind === "summary"} />)
      )}
    </>
  );
}
