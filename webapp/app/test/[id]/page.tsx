import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { getMaterial } from "@/lib/data";
import { canAccess } from "@/lib/files";
import { cached } from "@/lib/db";
import { fetchBytes } from "@/lib/filefetch";
import { decodeText, parseTest, pick } from "@/lib/testparser";
import TestRunner from "@/components/TestRunner";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export default async function TestPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ n?: string }>;
}) {
  const u = await requireUser();
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const m = await getMaterial(Number(id));
  if (!m || !canAccess(u, m)) notFound();

  const all = await cached(`test:${m.id}`, 10 * 60_000, async () => {
    const bytes = await fetchBytes(m);
    return bytes ? parseTest(decodeText(bytes)) : null;
  });

  const title = (m.file_name ?? "Тест").replace(/\.txt$/i, "");
  if (!all || all.length === 0) {
    return (
      <main className="shell">
        <div className="page-head">
          <Link href="/summary" className="back">‹</Link>
          <h1 style={{ fontSize: 22 }}>{title}</h1>
        </div>
        <div className="empty">
          <div className="big">🧪</div>
          {all === null ? "Не удалось загрузить файл теста." : "В файле не найдены вопросы в формате «?», «+», «-»."}
        </div>
      </main>
    );
  }

  const n = sp.n === "all" ? 0 : Math.min(Math.max(Number(sp.n) || 10, 1), all.length);
  const questions = pick(all, n);
  return (
    <main className="shell" style={{ paddingBottom: 120 }}>
      <TestRunner title={title} total={all.length} questions={questions} />
    </main>
  );
}
