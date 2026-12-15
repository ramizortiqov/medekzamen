import { NextRequest, NextResponse } from "next/server";
import { getMaterial, getUser } from "@/lib/data";
import { getSessionUserId } from "@/lib/session";
import { canAccess } from "@/lib/files";

export const runtime = "nodejs";

const METHODS: Record<string, [string, string]> = {
  photo: ["sendPhoto", "photo"],
  video: ["sendVideo", "video"],
  document: ["sendDocument", "document"],
  audio: ["sendAudio", "audio"],
  voice: ["sendVoice", "voice"],
  animation: ["sendAnimation", "animation"],
};

const last = new Map<number, number>();

/** Бот присылает материал пользователю в личный чат (по Telegram file_id, мгновенно). */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const uid = await getSessionUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const now = Date.now();
  if (now - (last.get(uid) ?? 0) < 1500) return NextResponse.json({ error: "too_fast" }, { status: 429 });
  last.set(uid, now);
  if (last.size > 5000) last.clear();

  const { id } = await ctx.params;
  const [user, m] = await Promise.all([getUser(uid), getMaterial(Number(id))]);
  if (!user || user.blocked || !m || !canAccess(user, m)) return NextResponse.json({ error: "forbidden" }, { status: 403 });

  const token = process.env.BOT_TOKEN?.trim();
  const sender = METHODS[m.type];
  if (!token || !sender || !m.file_id) return NextResponse.json({ error: "unavailable" }, { status: 404 });

  const admins = (process.env.ADMIN_IDS ?? "").split(/[,;]/).map((x) => Number(x.trim()));
  const protect = process.env.PROTECT_CONTENT === "1" && !admins.includes(uid);
  const caption = (m.caption ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(new RegExp(`#${m.tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "")
    .trim()
    .slice(0, 1000);

  const r = await fetch(`https://api.telegram.org/bot${token}/${sender[0]}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ chat_id: uid, [sender[1]]: m.file_id, caption: caption || undefined, protect_content: protect }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok) {
    // 403 — пользователь не запускал бота или заблокировал его.
    return NextResponse.json({ error: j.error_code === 403 ? "bot_blocked" : "failed" }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
