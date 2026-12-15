import { NextRequest, NextResponse } from "next/server";
import { getMaterial, getUser } from "@/lib/data";
import { getSessionUserId } from "@/lib/session";
import { canAccess } from "@/lib/files";

export const runtime = "nodejs";

function inlineResult(m: { id: number; type: string; file_id: string; file_name: string | null; caption: string | null }, title: string) {
  const base = { id: `m${m.id}` };
  switch (m.type) {
    case "photo":
      return { ...base, type: "photo", photo_file_id: m.file_id, title };
    case "video":
      return { ...base, type: "video", video_file_id: m.file_id, title };
    case "audio":
      return { ...base, type: "audio", audio_file_id: m.file_id };
    case "voice":
      return { ...base, type: "voice", voice_file_id: m.file_id, title };
    case "animation":
      return { ...base, type: "mpeg4_gif", mpeg4_file_id: m.file_id };
    default:
      return { ...base, type: "document", document_file_id: m.file_id, title };
  }
}

/** Готовит сообщение с файлом для Telegram.WebApp.shareMessage (выбор любого чата). */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const uid = await getSessionUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const [user, m] = await Promise.all([getUser(uid), getMaterial(Number(id))]);
  if (!user || user.blocked || !m || !canAccess(user, m)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const token = process.env.BOT_TOKEN?.trim();
  if (!token || !m.file_id || m.type === "text") return NextResponse.json({ error: "unavailable" }, { status: 404 });

  const title = (m.file_name || m.caption?.replace(/<[^>]+>/g, "").split("\n")[0] || "Материал").slice(0, 100);
  const r = await fetch(`https://api.telegram.org/bot${token}/savePreparedInlineMessage`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      user_id: uid,
      result: inlineResult({ ...m, file_id: m.file_id }, title),
      allow_user_chats: true,
      allow_bot_chats: false,
      allow_group_chats: true,
      allow_channel_chats: true,
    }),
  });
  const j = await r.json().catch(() => ({}));
  if (!j.ok || !j.result?.id) return NextResponse.json({ error: "failed" }, { status: 502 });
  return NextResponse.json({ id: j.result.id });
}
