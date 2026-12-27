import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/session";
import { loadQuestions } from "@/lib/testload";
import TestViewer from "@/components/TestViewer";

export const dynamic = "force-dynamic";
export const maxDuration = 30;

export default async function ViewPage({ params }: { params: Promise<{ id: string }> }) {
  const u = await requireUser();
  const { id } = await params;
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
          <div className="big">📖</div>
          {all === null ? "Не удалось загрузить файл." : "В файле не найдены вопросы в формате «?», «+», «-»."}
        </div>
      </main>
    );
  }
  return <TestViewer id={Number(id)} title={title} questions={all} />;
}
