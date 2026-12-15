import { NextRequest, NextResponse } from "next/server";
import { loginTelegramUser } from "@/lib/login";
import { verifyInitData, verifyLoginWidget } from "@/lib/telegram";

export const runtime = "nodejs";

// Mini App: POST { initData }
export async function POST(req: NextRequest) {
  const { initData } = await req.json().catch(() => ({}));
  const token = process.env.BOT_TOKEN;
  if (!token) return NextResponse.json({ result: "invalid", reason: "BOT_TOKEN_missing" }, { status: 500 });
  if (typeof initData !== "string") return NextResponse.json({ result: "invalid", reason: "no_init_data" }, { status: 400 });
  const v = verifyInitData(initData, token);
  if ("error" in v) {
    console.error("initData rejected:", v.error);
    return NextResponse.json({ result: "invalid", reason: v.error }, { status: 401 });
  }
  const result = await loginTelegramUser(v.user);
  return NextResponse.json({ result }, { status: result === "ok" ? 200 : 403 });
}

// Браузер: виджет «Войти через Telegram» редиректит сюда с параметрами в query.
export async function GET(req: NextRequest) {
  const token = process.env.BOT_TOKEN;
  const data = Object.fromEntries(req.nextUrl.searchParams.entries());
  const tg = token ? verifyLoginWidget(data, token) : null;
  const to = (path: string) => NextResponse.redirect(new URL(path, req.nextUrl.origin));
  if (!tg) return to("/login?e=invalid");
  const result = await loginTelegramUser(tg);
  return to(result === "ok" ? "/" : `/login?e=${result}`);
}
