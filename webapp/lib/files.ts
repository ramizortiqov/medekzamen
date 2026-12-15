import { createHmac, timingSafeEqual } from "node:crypto";
import type { Material, User } from "./data";
import { isAdmin } from "./admin";

/** Те же ограничения, что и в боте: группа, факультет, курс. */
export function canAccess(user: User, m: Material): boolean {
  if (isAdmin(user.user_id)) return true;
  if (m.group_lang && m.group_lang !== user.group_lang) return false;
  if (m.faculty && user.faculty && m.faculty !== user.faculty) return false;
  if (m.course && m.course > user.course) return false;
  return true;
}

function sign(id: number, exp: number) {
  const secret = process.env.SESSION_SECRET ?? "";
  return createHmac("sha256", secret).update(`dl:${id}:${exp}`).digest("base64url");
}

/** Короткоживущий токен: нужен, чтобы Telegram/браузер скачали файл без cookie. */
export function makeDownloadToken(id: number, ttlSec = 600) {
  const exp = Math.floor(Date.now() / 1000) + ttlSec;
  return `${exp}.${sign(id, exp)}`;
}

export function verifyDownloadToken(id: number, token: string | null): boolean {
  if (!token) return false;
  const [expStr, sig] = token.split(".");
  const exp = Number(expStr);
  if (!exp || !sig || exp < Date.now() / 1000) return false;
  const a = Buffer.from(sig);
  const b = Buffer.from(sign(id, exp));
  return a.length === b.length && timingSafeEqual(a, b);
}
