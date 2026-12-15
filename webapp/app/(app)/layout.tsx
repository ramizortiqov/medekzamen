import { Suspense } from "react";
import Nav from "@/components/Nav";
import NavProgress from "@/components/NavProgress";
import { requireUser } from "@/lib/session";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  await requireUser();
  return (
    <>
      <Suspense fallback={null}><NavProgress /></Suspense>
      <main className="shell">{children}</main>
      <Nav />
    </>
  );
}
