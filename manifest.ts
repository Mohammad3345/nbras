import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "نبراس — منارتك نحو التفوّق",
    short_name: "نبراس",
    description: "منصة تعليمية للبكالوريا المصرية والثانوية العامة مع مساعد ذكي.",
    start_url: "/",
    display: "standalone",
    dir: "rtl",
    lang: "ar",
    background_color: "#f6f7fb",
    theme_color: "#1e1b6b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
