import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { loadQuestions, parseCount } from "@/lib/testload";
import { pick } from "@/lib/testparser";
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
  const data = await loadQuestions(Number(id), u);
  if (!data) notFound();
  const { title, all } = data;

  if (!all || all.length === 0) {
    return (
      <main className="shell">
        <div className="page-head">
          <Link href="/tests" className="back">‹</Link>
          <h1 style={{ fontSize: 22 }}>{title}</h1>
        </div>
        <div className="empty">
          <div className="big">🧪</div>
          {all === null ? "Не удалось загрузить файл теста." : "В файле не найдены вопросы в формате «?», «+», «-»."}
        </div>
      </main>
    );
  }
  const questions = pick(all, parseCount(sp.n, all.length));
  return (
    <main className="shell" style={{ paddingBottom: 120 }}>
      <TestRunner title={title} total={all.length} questions={questions} />
    </main>
  );
}
