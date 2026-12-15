import type { Metadata } from "next";
import { requireUser } from "@/lib/session";
import { FACULTIES, GROUPS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Профиль" };

export default async function Me() {
  const u = await requireUser();
  const bot = process.env.NEXT_PUBLIC_BOT_USERNAME;
  const rows = [
    ["Имя", u.full_name ?? "—"],
    ["Курс", `${u.course}-й`],
    ["Факультет", u.faculty ? (FACULTIES[u.faculty] ?? u.faculty) : "Не указан"],
    ["Группа", GROUPS[u.group_lang] ?? u.group_lang],
    ["Регистрация", u.registered_at ? new Date(u.registered_at).toISOString().slice(0, 10) : "—"],
  ];
  return (
    <>
      <div className="page-head"><h1>Профиль</h1></div>
      {rows.map(([k, v]) => (
        <div className="row" key={k}>
          <div className="body">
            <div className="s">{k}</div>
            <div className="t">{v}</div>
          </div>
        </div>
      ))}
      <p style={{ color: "var(--muted)", fontSize: 13 }}>Курс и факультет меняются в боте командой /start.</p>
      <div className="actions">
        {bot && <a className="btn ghost" href={`https://t.me/${bot}`}>Открыть бота</a>}
        <form action="/api/auth/logout" method="post">
          <button className="btn danger" type="submit">Выйти</button>
        </form>
      </div>
    </>
  );
}
