import Link from "next/link";

export default function CourseTabs({
  base,
  current,
  max,
  extra = "",
}: {
  base: string;
  current: number;
  max: number;
  extra?: string;
}) {
  if (max < 2) return null;
  return (
    <div className="seg" role="tablist">
      {Array.from({ length: max }, (_, i) => i + 1).map((c) => (
        <Link key={c} href={`${base}?${extra}course=${c}`} className={c === current ? "on" : ""} replace>
          {c} курс
        </Link>
      ))}
    </div>
  );
}
