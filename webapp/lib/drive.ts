import { SignJWT, importPKCS8 } from "jose";

type Creds = { client_email: string; private_key: string };

function loadCreds(): Creds | null {
  const raw = process.env.GDRIVE_CREDENTIALS_JSON?.trim();
  if (!raw) return null;
  try {
    const text = raw.startsWith("{") ? raw : Buffer.from(raw, "base64").toString("utf8");
    return JSON.parse(text);
  } catch {
    return null;
  }
}

let token: { value: string; exp: number } | null = null;

async function accessToken(): Promise<string | null> {
  if (token && token.exp > Date.now() + 60_000) return token.value;
  const creds = loadCreds();
  if (!creds) return null;
  const key = await importPKCS8(creds.private_key, "RS256");
  const jwt = await new SignJWT({ scope: "https://www.googleapis.com/auth/drive.readonly" })
    .setProtectedHeader({ alg: "RS256", typ: "JWT" })
    .setIssuer(creds.client_email)
    .setSubject(creds.client_email)
    .setAudience("https://oauth2.googleapis.com/token")
    .setIssuedAt()
    .setExpirationTime("1h")
    .sign(key);
  const r = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });
  const j = await r.json();
  if (!j.access_token) return null;
  token = { value: j.access_token, exp: Date.now() + (j.expires_in ?? 3600) * 1000 };
  return token.value;
}

/** Потоковое скачивание файла с Google Диска (с поддержкой Range для видео). */
export async function driveStream(fileId: string, range: string | null): Promise<Response | null> {
  const t = await accessToken();
  if (!t) return null;
  const headers: Record<string, string> = { Authorization: `Bearer ${t}` };
  if (range) headers.Range = range;
  const r = await fetch(
    `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    { headers, cache: "no-store" },
  );
  if (r.status === 403 || r.status === 400) {
    // Google-документ (не бинарный файл) — экспортируем в PDF.
    const e = await fetch(
      `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(fileId)}/export?mimeType=application/pdf`,
      { headers: { Authorization: `Bearer ${t}` }, cache: "no-store" },
    );
    return e.ok ? e : null;
  }
  return r.ok || r.status === 206 ? r : null;
}
