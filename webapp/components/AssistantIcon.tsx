/** Логотип «Ассистент»: кольцо с галочкой. Цвет задаётся через color (по умолчанию бирюзовый). */
export default function AssistantIcon({ size = 24, color = "#1fbf9a" }: { size?: number; color?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" fill="none" aria-hidden="true" style={{ display: "block", flex: "none" }}>
      <circle cx="24" cy="24" r="19" stroke={color} strokeWidth="4.5" />
      <path d="m14.5 25 6.8 6.8L34 18" stroke={color} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
