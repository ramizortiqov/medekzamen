import Link from "next/link";
import MaterialCard from "@/components/MaterialCard";
import { requireUser } from "@/lib/session";
import { getMaterials } from "@/lib/data";

export default async function TagPage({
  params,
  searchParams,
}: {
  params: Promise<{ tag: string }>;
  searchParams: Promise<{ k?: string; c?: string; n?: string; t?: string }>;
}) {
  const u = await requireUser();
  const [{ tag: raw }, sp] = await Promise.all([params, searchParams]);
  const tag = decodeURIComponent(raw);
  const kind = sp.k === "materials" || sp.k === "summary" ? sp.k : "exam";
  const course = Math.min(Math.max(Number(sp.c) || u.course, 1), u.course);
  // Для материалов бот не фильтрует по факультету, для экзамена/итога — фильтрует.
  const faculty = kind === "materials" ? null : u.faculty;

  const items = await getMaterials(tag, course, u.group_lang, faculty);
  const back =
    kind === "materials" ? `/materials?type=${sp.t ?? "lecture"}&course=${course}` : kind === "summary" ? `/summary?course=${course}` : `/exam?course=${course}`;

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
