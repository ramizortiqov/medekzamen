import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/session";
import { isAdmin } from "@/lib/admin";
import { MAX_COURSE_FOR_TESTS, TEST_KINDS } from "@/lib/catalog";

export const metadata: Metadata = { title: "Ассистент" };

export default async function Tests() {
  const u = await requireUser();
  if (!isAdmin(u.user_id) && u.course > MAX_COURSE_FOR_TESTS) {
    return (
      <>
        <h1>Ассистент</h1>
        <div className="empty"><div className="big">🎓</div>Ассистент доступен для 1–{MAX_COURSE_FOR_TESTS} курсов.</div>
      </>
    );
  }
  return (
    <>
      <div className="page-head">
        <div>
          <h1>Ассистент</h1>
          <div className="sub">Шаг 1 · итог или ДИФ</div>
        </div>
      </div>
      <div className="grid">
        {Object.entries(TEST_KINDS).map(([id, k]) => (
          <Link key={id} href={`/tests/${id}`} className="card" prefetch>
            <span className="ico">{k.icon}</span>
            <span className="t">{k.title}</span>
            <span className="s">{id === "dif" ? "Зимний и летний" : "Тесты по итогам"}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
