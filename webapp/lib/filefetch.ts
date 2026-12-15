import type { Material } from "./data";
import { driveStream } from "./drive";
import { telegramFileUrl } from "./telegram";

const MAX = 8 * 1024 * 1024;

/** Скачивает небольшой файл целиком (для разбора тестов). */
export async function fetchBytes(m: Material): Promise<Uint8Array | null> {
  const attempts: Array<() => Promise<Response | null>> = [];
  if (m.drive_file_id) attempts.push(() => driveStream(m.drive_file_id!, null));
  if (m.file_id) {
    attempts.push(async () => {
      const url = await telegramFileUrl(m.file_id!);
      return url ? fetch(url, { cache: "no-store" }) : null;
    });
  }
  for (const run of attempts) {
    try {
      const r = await run();
      if (!r?.ok) continue;
      if (Number(r.headers.get("content-length") ?? 0) > MAX) continue;
      const buf = new Uint8Array(await r.arrayBuffer());
      if (buf.length <= MAX) return buf;
    } catch {
      /* пробуем следующий источник */
    }
  }
  return null;
}
