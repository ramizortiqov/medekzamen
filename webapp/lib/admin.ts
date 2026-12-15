// Те же админы, что и в боте: переменная ADMIN_IDS, иначе список по умолчанию.
const DEFAULT = [6720999592, 6520890849, 5743119052];

const ids = (() => {
  const raw = (process.env.ADMIN_IDS ?? "")
    .split(/[,;]/)
    .map((x) => Number(x.trim()))
    .filter((n) => Number.isFinite(n) && n !== 0);
  return new Set(raw.length ? raw : DEFAULT);
})();

export const isAdmin = (userId: number) => ids.has(userId);
