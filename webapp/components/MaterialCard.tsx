import type { Material } from "@/lib/data";
import MaterialActions from "./MaterialActions";

const ICONS: Record<string, string> = {
  photo: "🖼️",
  video: "🎬",
  audio: "🎧",
  voice: "🎙️",
  animation: "🎞️",
  document: "📄",
  text: "💬",
};

function clean(caption: string | null, tag: string) {
  return (caption ?? "")
    .replace(/<[^>]+>/g, "")
    .replace(new RegExp(`#${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}\\b`, "gi"), "")
    .trim();
}

export default function MaterialCard({ m, test = false }: { m: Material; test?: boolean }) {
  const src = `/api/file/${m.id}`;
  const caption = clean(m.caption, m.tag);

  if (m.type === "text") {
    return (
      <div className="mat">
        <div className="text">{caption}</div>
      </div>
    );
  }

  const title = m.file_name || caption.split("\n")[0] || "Материал";
  return (
    <div className="mat">
      <div className="head">
        <span className="ico">{ICONS[m.type] ?? "📄"}</span>
        <div className="body" style={{ minWidth: 0 }}>
          <div className="t" style={{ fontWeight: 600, overflowWrap: "anywhere" }}>{title}</div>
          {caption && caption.replace(/^[^\p{L}\p{N}]+/u, "") !== title.replace(/^[^\p{L}\p{N}]+/u, "") && (
            <div className="s" style={{ color: "var(--muted)", fontSize: 13 }}>{caption.slice(0, 140)}</div>
          )}
        </div>
      </div>

      {m.type === "photo" && <img src={src} alt={title} loading="lazy" decoding="async" />}
      {(m.type === "video" || m.type === "animation") && (
        <video src={src} controls playsInline preload="metadata" muted={m.type === "animation"} loop={m.type === "animation"} />
      )}
      {(m.type === "audio" || m.type === "voice") && <audio src={src} controls preload="none" />}

      <MaterialActions id={m.id} title={title} canSend={!!m.file_id} test={test && /\.txt$/i.test(m.file_name ?? "")} />
    </div>
  );
}
