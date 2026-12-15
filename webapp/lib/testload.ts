import { cached } from "./db";
import { getMaterial, type User } from "./data";
import { canAccess } from "./files";
import { fetchBytes } from "./filefetch";
import { decodeText, parseTest, type Question } from "./testparser";

/** Загружает и разбирает .txt с вопросами (кэш 10 минут). all=null — файл не загрузился. */
export async function loadQuestions(
  id: number,
  user: User,
): Promise<{ title: string; all: Question[] | null } | null> {
  const m = await getMaterial(id);
  if (!m || !canAccess(user, m)) return null;
  const all = await cached(`test:${m.id}`, 10 * 60_000, async () => {
    const bytes = await fetchBytes(m);
    return bytes ? parseTest(decodeText(bytes)) : null;
  });
  return { title: (m.file_name ?? "Тест").replace(/\.txt$/i, ""), all };
}

export function parseCount(n: string | undefined, total: number): number {
  return n === "all" ? 0 : Math.min(Math.max(Number(n) || 10, 1), total);
}
