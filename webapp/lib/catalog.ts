import subjectsJson from "../subjects.json";

export const FACULTIES: Record<string, string> = {
  tibbi: "Тибби",
  stom: "Стоматологи",
  ped: "Педиатри",
  pharm: "Фармацевти",
  ntch: "НТЧ",
};
export const GROUPS: Record<string, string> = { ru: "Русский", tj: "Таджикский" };

export const MAX_COURSE_FOR_SUMMARY = 3;
export const SUMMARY_SECTIONS = 4;

/** Разделы ассистента: итог (4 подраздела) и ДИФ (зимний/летний), теги как в боте. */
export type TestKind = {
  title: string;
  icon: string;
  tag: string;
  maxCourse: number;
  sections: (course: number) => string[];
  hint: (course: number) => string;
  pick: string;
  empty: string;
};
export const TEST_KINDS: Record<string, TestKind> = {
  itog: {
    title: "Итог", icon: "📋", tag: "summary", maxCourse: MAX_COURSE_FOR_SUMMARY,
    sections: (c) => Array.from({ length: SUMMARY_SECTIONS }, (_, i) => `Итог ${c}.${i + 1}`),
    hint: (c) => `Итоги ${c}.1 – ${c}.${SUMMARY_SECTIONS}`,
    pick: "выберите итог", empty: "В этом итоге пока нет тестов",
  },
  dif: {
    title: "ДИФ", icon: "📝", tag: "dif", maxCourse: 3,
    sections: () => ["ДИФ зимний", "ДИФ летний"],
    hint: () => "Зимний и летний",
    pick: "зимний или летний", empty: "В этом ДИФ пока нет тестов",
  },
};
export const getTestKind = (k: string): TestKind | null => (Object.hasOwn(TEST_KINDS, k) ? TEST_KINDS[k] : null);
/** Старший курс, для которого есть хотя бы один раздел ассистента. */
export const MAX_COURSE_FOR_TESTS = Math.max(...Object.values(TEST_KINDS).map((k) => k.maxCourse));

export const MAT_PREFIX = "mat";

export const MATERIAL_TYPES: Record<string, { title: string; icon: string }> = {
  lecture: { title: "Лекции + темплан", icon: "📖" },
  practice: { title: "Практика", icon: "🔬" },
  video: { title: "Видео", icon: "🎥" },
};

const DEFAULTS = subjectsJson as unknown as Record<string, [string, string][]>;

export type Subject = { name: string; tag: string };

export function defaultSubjects(section: string, course: number): Subject[] {
  return (DEFAULTS[String(course)] ?? []).map(([base, name]) => ({
    name,
    tag: section === "exam" ? base : `${section}_${MAT_PREFIX}${base}`,
  }));
}

/** «🧪 Химия» → { emoji: "🧪", title: "Химия" } */
export function splitEmoji(name: string): { emoji: string; title: string } {
  const m = name.match(/^([^\p{L}\p{N}]+)\s*(.*)$/u);
  if (m && m[2]) return { emoji: m[1].trim(), title: m[2] };
  return { emoji: "📘", title: name };
}
