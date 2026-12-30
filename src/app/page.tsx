import type { Metadata } from "next";
import { AssistantClient } from "@/components/AssistantClient";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "المساعد الذكي",
  description: "مساعد نبراس الذكي يلخّص الدروس وينشئ امتحانات تجريبية بنظام 50% اختيار من متعدد و50% مقالي.",
  alternates: { canonical: "/assistant" },
};

type Props = { searchParams: Promise<{ subject?: string; lessons?: string; mode?: string }> };

export default async function AssistantPage({ searchParams }: Props) {
  const sp = await searchParams;
  const user = await getCurrentUser();
  const mode = sp.mode === "exam" || sp.mode === "ask" || sp.mode === "summary" ? sp.mode : undefined;
  return (
    <div className="mx-auto max-w-7xl px-4 py-10">
      <h1 className="text-4xl font-black text-indigo-950">✨ مساعد نبراس الذكي</h1>
      <p className="mt-2 max-w-3xl leading-8 text-slate-600">
        لخّص أي درس من كتب الوزارة، أو أنشئ امتحانًا تجريبيًا بنفس شكل امتحانات 2026/2027، أو اسأل عن أي نقطة. يعمل لجميع الطلاب
        بدون تسجيل، وتسجيل الدخول بجوجل يتيح لك حفظ نتائجك.
      </p>
      <div className="mt-6">
        <AssistantClient
          loggedIn={Boolean(user)}
          initialSubject={sp.subject}
          initialLessons={sp.lessons ? sp.lessons.split(",").filter(Boolean).slice(0, 40) : []}
          initialMode={mode}
        />
      </div>
    </div>
  );
}
