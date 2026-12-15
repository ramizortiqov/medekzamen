import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { cache } from "react";
import { redirect } from "next/navigation";
import { getUser, type User } from "./data";

const COOKIE = "me_session";
const MAX_AGE = 60 * 60 * 24 * 30;

function key() {
  const s = process.env.SESSION_SECRET;
  if (!s) throw new Error("SESSION_SECRET is not set");
  return new TextEncoder().encode(s);
}

export async function createSession(userId: number) {
  const token = await new SignJWT({ uid: userId })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(key());
  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: MAX_AGE,
  });
}

export async function destroySession() {
  (await cookies()).delete(COOKIE);
}

export const getSessionUserId = cache(async (): Promise<number | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, key());
    return typeof payload.uid === "number" ? payload.uid : null;
  } catch {
    return null;
  }
});

/** Для страниц: вернуть пользователя или отправить на вход. */
export const requireUser = cache(async (): Promise<User> => {
  const id = await getSessionUserId();
  if (!id) redirect("/login");
  const user = await getUser(id);
  if (!user || user.blocked) {
    redirect("/login?e=" + (user?.blocked ? "blocked" : "unregistered"));
  }
  return user;
});
