import { getUser } from "./data";
import { createSession } from "./session";
import { isChannelMember, type TgUser } from "./telegram";

export type LoginResult = "ok" | "unregistered" | "blocked" | "not_subscribed";

export async function loginTelegramUser(tg: TgUser): Promise<LoginResult> {
  const user = await getUser(tg.id);
  if (!user) return "unregistered";
  if (user.blocked) return "blocked";
  if (!(await isChannelMember(tg.id))) return "not_subscribed";
  await createSession(tg.id);
  return "ok";
}
