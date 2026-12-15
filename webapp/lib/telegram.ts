import { createHmac, createHash, timingSafeEqual } from "node:crypto";

export type TgUser = { id: number; first_name?: string; username?: string };

function safeEq(a: string, b: string) {
  const x = Buffer.from(a, "hex");
  const y = Buffer.from(b, "hex");
  return x.length === y.length && timingSafeEqual(x, y);
}

const MAX_AGE_S = 60 * 60 * 24;

/** Проверка initData из Telegram Mini App. */
export type VerifyResult = { user: TgUser } | { error: "no_hash" | "bad_signature" | "expired" | "no_user" };

export function verifyInitData(initData: string, rawToken: string): VerifyResult {
  const botToken = rawToken.trim().replace(/^["']|["']$/g, "");
  const params = new URLSearchParams(initData);
  const hash = params.get("hash");
  if (!hash) return { error: "no_hash" };
  params.delete("hash");
  const check = [...params.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([k, v]) => `${k}=${v}`)
    .join("\n");
  const secret = createHmac("sha256", "WebAppData").update(botToken).digest();
  const calc = createHmac("sha256", secret).update(check).digest("hex");
  if (!safeEq(calc, hash)) return { error: "bad_signature" };
  const authDate = Number(params.get("auth_date"));
  if (!authDate || Date.now() / 1000 - authDate > MAX_AGE_S) return { error: "expired" };
  try {
    const u = JSON.parse(params.get("user") ?? "");
    return typeof u?.id === "number" ? { user: u } : { error: "no_user" };
  } catch {
    return { error: "no_user" };
  }
}

/** Проверка данных виджета «Войти через Telegram» (в обычном браузере). */
export function verifyLoginWidget(data: Record<string, string>, rawToken: string): TgUser | null {
  const botToken = rawToken.trim().replace(/^["']|["']$/g, "");
  const { hash, ...rest } = data;
  if (!hash) return null;
  const check = Object.keys(rest)
    .sort()
    .map((k) => `${k}=${rest[k]}`)
    .join("\n");
  const secret = createHash("sha256").update(botToken).digest();
  const calc = createHmac("sha256", secret).update(check).digest("hex");
  if (!safeEq(calc, hash)) return null;
  if (!rest.auth_date || Date.now() / 1000 - Number(rest.auth_date) > MAX_AGE_S) return null;
  const id = Number(rest.id);
  return Number.isFinite(id) ? { id, first_name: rest.first_name, username: rest.username } : null;
}

/** Подписан ли пользователь на канал (как в боте; при сбое API не блокируем). */
export async function isChannelMember(userId: number): Promise<boolean> {
  const token = process.env.BOT_TOKEN;
  const chat = process.env.CHANNEL_ID;
  if (!token || !chat) return true;
  try {
    const r = await fetch(
      `https://api.telegram.org/bot${token}/getChatMember?chat_id=${chat}&user_id=${userId}`,
      { cache: "no-store" },
    );
    const j = await r.json();
    if (!j.ok) return true;
    return !["left", "kicked"].includes(j.result?.status);
  } catch {
    return true;
  }
}

const pathCache = new Map<string, { at: number; path: string }>();

/** Прямая ссылка на файл по Telegram file_id (до 20 МБ). */
export async function telegramFileUrl(fileId: string): Promise<string | null> {
  const token = process.env.BOT_TOKEN;
  if (!token) return null;
  const hit = pathCache.get(fileId);
  if (hit && Date.now() - hit.at < 50 * 60_000) return `https://api.telegram.org/file/bot${token}/${hit.path}`;
  const r = await fetch(`https://api.telegram.org/bot${token}/getFile?file_id=${encodeURIComponent(fileId)}`, {
    cache: "no-store",
  });
  const j = await r.json();
  if (!j.ok || !j.result?.file_path) return null;
  if (pathCache.size > 1000) pathCache.clear();
  pathCache.set(fileId, { at: Date.now(), path: j.result.file_path });
  return `https://api.telegram.org/file/bot${token}/${j.result.file_path}`;
}
