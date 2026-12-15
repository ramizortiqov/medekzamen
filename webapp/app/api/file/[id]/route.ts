import { NextRequest, NextResponse } from "next/server";
import { getMaterial, getUser } from "@/lib/data";
import { getSessionUserId } from "@/lib/session";
import { driveStream } from "@/lib/drive";
import { telegramFileUrl } from "@/lib/telegram";

export const runtime = "nodejs";
export const maxDuration = 60;

const MIME_BY_TYPE: Record<string, string> = {
  photo: "image/jpeg",
  video: "video/mp4",
  audio: "audio/mpeg",
  voice: "audio/ogg",
  animation: "video/mp4",
};

const MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  txt: "text/plain; charset=utf-8",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  mp4: "video/mp4",
  mp3: "audio/mpeg",
  ogg: "audio/ogg",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
};

export async function GET(req: NextRequest, ctx: { params: Promise<{ id: string }> }) {
  const uid = await getSessionUserId();
  if (!uid) return new NextResponse("Unauthorized", { status: 401 });
  const [user, { id }] = await Promise.all([getUser(uid), ctx.params]);
  if (!user || user.blocked) return new NextResponse("Forbidden", { status: 403 });

  const m = await getMaterial(Number(id));
  if (!m) return new NextResponse("Not found", { status: 404 });
  // Те же ограничения, что и в боте: группа и (для экзаменов/итогов) факультет.
  if (m.group_lang && m.group_lang !== user.group_lang) return new NextResponse("Forbidden", { status: 403 });
  if (m.faculty && user.faculty && m.faculty !== user.faculty) return new NextResponse("Forbidden", { status: 403 });
  if (m.course && m.course > user.course) return new NextResponse("Forbidden", { status: 403 });

  const range = req.headers.get("range");
  let upstream: Response | null = null;
  try {
    if (m.drive_file_id) upstream = await driveStream(m.drive_file_id, range);
  } catch {
    upstream = null;
  }
  if (!upstream && m.file_id) {
    try {
      const url = await telegramFileUrl(m.file_id);
      if (url) {
        const r = await fetch(url, { headers: range ? { Range: range } : {}, cache: "no-store" });
        if (r.ok || r.status === 206) upstream = r;
      }
    } catch {
      upstream = null;
    }
  }
  if (!upstream?.body) {
    return new NextResponse("Файл недоступен в вебе (больше 20 МБ). Откройте его в боте.", { status: 404 });
  }

  const ext = (m.file_name ?? "").split(".").pop()?.toLowerCase() ?? "";
  const type =
    MIME_BY_EXT[ext] ??
    (upstream.headers.get("content-type") !== "application/octet-stream" ? upstream.headers.get("content-type") : null) ??
    MIME_BY_TYPE[m.type] ??
    "application/octet-stream";
  const download = req.nextUrl.searchParams.get("dl") === "1";
  const name = encodeURIComponent(m.file_name ?? `material-${m.id}`);

  const headers = new Headers({
    "Content-Type": type,
    "Content-Disposition": `${download ? "attachment" : "inline"}; filename*=UTF-8''${name}`,
    "Cache-Control": "private, max-age=86400",
    "Accept-Ranges": "bytes",
    "X-Content-Type-Options": "nosniff",
  });
  for (const h of ["content-length", "content-range"]) {
    const v = upstream.headers.get(h);
    if (v) headers.set(h, v);
  }
  return new Response(upstream.body, { status: upstream.status, headers });
}
