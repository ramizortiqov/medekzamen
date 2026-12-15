export type Option = { t: string; ok: boolean };
export type Question = { q: string; options: Option[] };

/** UTF-8, а если файл в старой кодировке (Windows-1251) — декодируем как cp1251. */
export function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes).replace(/^﻿/, "");
  } catch {
    return new TextDecoder("windows-1251").decode(bytes);
  }
}

/**
 * Формат: строка вопроса (начинается с «?» либо заканчивается на «?»),
 * затем варианты: «+ ...» — правильный, «- ...» — неправильный.
 * Многострочные вопросы/варианты и пустые строки между блоками поддерживаются.
 */
export function parseTest(text: string): Question[] {
  const out: Question[] = [];
  let cur: Question | null = null;
  let blank = false;

  const push = () => {
    if (cur && cur.options.length >= 2 && cur.options.some((o) => o.ok)) out.push(cur);
    cur = null;
  };

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) {
      blank = true;
      continue;
    }
    const first = line[0];
    if ((first === "+" || first === "-") && cur) {
      cur.options.push({ t: line.slice(1).trim(), ok: first === "+" });
    } else if (first === "+" || first === "-") {
      // вариант без вопроса — пропускаем
    } else {
      const hasOptions = !!cur && cur.options.length > 0;
      const isQuestionLine = line.startsWith("?") || line.endsWith("?");
      if (!cur || (hasOptions && (isQuestionLine || blank))) {
        push();
        cur = { q: line.replace(/^\?\s*/, "").trim(), options: [] };
      } else if (hasOptions) {
        cur.options[cur.options.length - 1].t += " " + line;
      } else {
        cur.q += " " + line.replace(/^\?\s*/, "");
      }
    }
    blank = false;
  }
  push();
  return out.filter((x) => x.q);
}

function shuffle<T>(a: T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** Случайная выборка n вопросов (0 = все) с перемешанными вариантами. */
export function pick(all: Question[], n: number): Question[] {
  const qs = shuffle(all);
  const chosen = n > 0 ? qs.slice(0, n) : qs;
  return chosen.map((q) => ({ q: q.q, options: shuffle(q.options) }));
}
