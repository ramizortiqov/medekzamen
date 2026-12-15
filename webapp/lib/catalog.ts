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
