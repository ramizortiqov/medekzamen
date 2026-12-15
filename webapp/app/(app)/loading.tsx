export default function Loading() {
  return (
    <>
      <div className="sk" style={{ height: 40, width: "60%", marginBottom: 20 }} />
      <div className="grid auto">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="sk" style={{ height: 108 }} />
        ))}
      </div>
    </>
  );
}
