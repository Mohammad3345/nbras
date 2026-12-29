import type { MetadataRoute } from "next";
import { GRADES, SUBJECTS } from "@/data/curriculum";
import { TEACHERS } from "@/data/teachers";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (process.env.NEXT_PUBLIC_SITE_URL || process.env.SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const paths = [
    "/",
    "/lectures",
    "/teachers",
    "/books",
    "/assistant",
    ...GRADES.map((g) => `/grades/${g.id}`),
    ...SUBJECTS.map((s) => `/subjects/${s.id}`),
    ...TEACHERS.map((t) => `/teachers/${t.id}`),
  ];
  return paths.map((p) => ({ url: `${base}${p}`, changeFrequency: "weekly", priority: p === "/" ? 1 : 0.7 }));
}
