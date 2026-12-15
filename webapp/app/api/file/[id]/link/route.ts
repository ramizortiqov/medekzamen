import { NextRequest, NextResponse } from "next/server";
import { getMaterial, getUser } from "@/lib/data";
import { getSessionUserId } from "@/lib/session";
import { canAccess, makeDownloadToken } from "@/lib/files";

export const runtime = "nodejs";

/** Выдаёт ссылку на скачивание на 10 минут (для Telegram и браузера без cookie). */
export async function POST(_req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const uid = await getSessionUserId();
  if (!uid) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  const [user, m] = await Promise.all([getUser(uid), getMaterial(Number(id))]);
  if (!user || user.blocked || !m || !canAccess(user, m)) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const url = `/api/file/${m.id}?dl=1&t=${makeDownloadToken(m.id)}`;
  return NextResponse.json({ url, name: m.file_name ?? `material-${m.id}` });
}
