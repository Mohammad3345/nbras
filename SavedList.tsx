"use client";

import { useState } from "react";
import { Markdown } from "./Markdown";

type Item = { id: number; kind: string; title: string; content: string; createdAt: string };

const KIND: Record<string, string> = { summary: "📝 ملخص", exam: "🎯 امتحان", answer: "💬 إجابة" };

type ExamData = {
  questions: ({ type: "mcq"; q: string; options: string[]; answer: number; explanation: string } | { type: "essay"; q: string; modelAnswer: string })[];
};

function ExamView({ content }: { content: string }) {
  let exam: ExamData | null = null;
  try {
    exam = JSON.parse(content) as ExamData;
  } catch {
    return <Markdown text={content} />;
  }
  return (
    <ol className="space-y-3 text-sm">
      {exam.questions.map((q, i) => (
        <li key={i} className="rounded-lg bg-slate-50 p-3">
          <p className="font-bold">
            {i + 1}. {q.q}
          </p>
          {q.type === "mcq" ? (
            <ul className="mt-1 space-y-0.5">
              {q.options.map((o, oi) => (
                <li key={oi} className={oi === q.answer ? "font-bold text-emerald-700" : "text-slate-600"}>
                  {oi === q.answer ? "✔ " : "• "}
                  {o}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-emerald-800">الإجابة: {q.modelAnswer}</p>
          )}
        </li>
      ))}
    </ol>
  );
}

export function SavedList({ initial }: { initial: Item[] }) {
  const [items, setItems] = useState(initial);
  const [open, setOpen] = useState<number | null>(null);

  async function remove(id: number) {
    const r = await fetch(`/api/saved?id=${id}`, { method: "DELETE" });
    if (r.ok) setItems((p) => p.filter((x) => x.id !== id));
  }

  if (!items.length) {
    return <p className="rounded-xl border border-dashed border-indigo-200 bg-white p-8 text-center text-slate-500">لا توجد عناصر محفوظة بعد. استخدم المساعد الذكي ثم اضغط «حفظ».</p>;
  }

  return (
    <ul className="space-y-3">
      {items.map((it) => (
        <li key={it.id} className="rounded-xl border border-indigo-100 bg-white">
          <div className="flex items-center gap-3 p-4">
            <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-bold text-indigo-800">{KIND[it.kind] ?? it.kind}</span>
            <button onClick={() => setOpen(open === it.id ? null : it.id)} className="flex-1 text-right font-extrabold text-slate-900 hover:text-indigo-700">
              {it.title}
            </button>
            <span className="text-xs text-slate-400">{new Date(it.createdAt).toLocaleDateString("ar-EG")}</span>
            <button onClick={() => remove(it.id)} className="text-xs font-bold text-rose-600 hover:underline">
              حذف
            </button>
          </div>
          {open === it.id && <div className="border-t border-slate-100 p-4">{it.kind === "exam" ? <ExamView content={it.content} /> : <Markdown text={it.content} />}</div>}
        </li>
      ))}
    </ul>
  );
}
