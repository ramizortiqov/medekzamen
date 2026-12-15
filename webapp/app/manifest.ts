import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MedEkzamen",
    short_name: "MedEkzamen",
    description: "Экзамены, лекции, практика и видео для студентов-медиков",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#0b0f1a",
    theme_color: "#3b6cff",
    lang: "ru",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
