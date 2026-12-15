import { cache } from "react";
import { cached, pool } from "./db";
import { defaultSubjects, type Subject } from "./catalog";

export type User = {
  user_id: number;
  username: string | null;
  full_name: string | null;
  course: number;
  faculty: string | null;
  group_lang: string;
  registered_at: Date | null;
  blocked: boolean;
};

export type Material = {
  id: number;
  tag: string;
  type: string;
  file_id: string | null;
  file_name: string | null;
  caption: string | null;
  course: number | null;
  faculty: string | null;
  group_lang: string | null;
  drive_file_id: string | null;
};

/** Один запрос: профиль + признак блокировки. */
export const getUser = cache(async (userId: number): Promise<User | null> => {
  const { rows } = await pool.query(
    `SELECT u.user_id, u.username, u.full_name, u.course, u.faculty, u.group_lang, u.registered_at,
            (b.user_id IS NOT NULL) AS blocked
       FROM users u LEFT JOIN blocked_users b ON b.user_id = u.user_id
      WHERE u.user_id = $1`,
    [userId],
  );
  // BIGINT приходит строкой — приводим к числу (иначе проверка админа не сработает).
  return rows[0] ? { ...rows[0], user_id: Number(rows[0].user_id) } : null;
});

/** Предметы раздела: из drive_subjects, а если пусто — встроенный список (как в боте). */
export async function getSubjects(
  section: string,
  faculty: string,
  course: number,
  group: string,
): Promise<Subject[]> {
  return cached(`subj:${section}:${faculty}:${course}:${group}`, 60_000, async () => {
    const { rows } = await pool.query(
      `SELECT subject_name, tag FROM drive_subjects
        WHERE section = $1 AND faculty = $2 AND course = $3 AND group_lang = $4
        ORDER BY subject_name`,
      [section, faculty, course, group],
    );
    if (rows.length) return rows.map((r) => ({ name: r.subject_name as string, tag: r.tag as string }));
    return defaultSubjects(section, course);
  });
}

/** Материалы тега с теми же правилами видимости, что и в боте. */
export async function getMaterials(
  tag: string,
  course: number | null,
  group: string,
  faculty: string | null,
): Promise<Material[]> {
  const all = await cached(`mat:${tag}`, 30_000, async () => {
    const { rows } = await pool.query<Material>(
      `SELECT id, tag, type, file_id, file_name, caption, course, faculty, group_lang, drive_file_id
         FROM materials WHERE tag = $1 ORDER BY created_at, id`,
      [tag],
    );
    return rows;
  });
  return all.filter(
    (m) =>
      (course === null || m.course === null || m.course === course) &&
      (m.group_lang === null || m.group_lang === group) &&
      (faculty === null || m.faculty === null || m.faculty === faculty),
  );
}

export async function getMaterial(id: number): Promise<Material | null> {
  const { rows } = await pool.query<Material>(
    `SELECT id, tag, type, file_id, file_name, caption, course, faculty, group_lang, drive_file_id
       FROM materials WHERE id = $1`,
    [id],
  );
  return rows[0] ?? null;
}
