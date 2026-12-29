"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { GradeId, Unit } from "@/data/curriculum";
import { lectureLink, type Teacher } from "@/data/teachers";

const LS_KEY = "nibras_done_lessons";

export function LessonList({
  subjectId,
  grade,
  units,
  teachers,
  loggedIn,
}: {
  subjectId: string;
  grade: GradeId;
  units: Unit[];
  teachers: Teacher[];
  loggedIn: boolean;
}) {
  const [done, setDone] = useState<Set<string>>(new Set());
  const [openLesson, setOpenLesson] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      if (loggedIn) {
        try {
          const r = await fetch("/api/progress");
          const d = (await r.json()) as { done: string[] };
          if (!cancelled) setDone(new Set(d.done));
          return;
        } catch {
          /* ignore */
        }
      }
      try {
        const raw = localStorage.getItem(LS_KEY);
        if (raw && !cancelled) setDone(new Set(JSON.parse(raw) as string[]));
      } catch {
        /* ignore */
      }
    }
    load();
    return () => {
      cancelled = true;
    };
  }, [loggedIn]);

  const toggle = useCallback(
    (id: string) => {
      setDone((prev) => {
        const next = new Set(prev);
        const nowDone = !next.has(id);
        if (nowDone) next.add(id);
        else next.delete(id);
        if (loggedIn) {
          fetch("/api/progress", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ lessonId: id, done: nowDone }),
          }).catch(() => undefined);
        } else {
          try {
            localStorage.setItem(LS_KEY, JSON.stringify([...next]));
          } catch {
            /* ignore */
          }
        }
        return next;
      });
    },
    [loggedIn],
  );

  const all = useMemo(() => units.flatMap((u) => u.lessons.map((l) => l.id)), [units]);
  const finished = all.filter((id) => done.has(id)).length;
  const pct = all.length ? Math.round((finished / all.length) * 100) : 0;

  if (!units.length) return null;

  return (
    <div>
      <div className="mb-5 rounded-2xl border border-indigo-100 bg-white p-4">
        <div className="flex items-center justify-between text-sm font-bold">
          <span>تقدّمك في المادة</span>
          <span className="text-indigo-700">
            {finished} / {all.length} ({pct}%)
          </span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-indigo-50">
          <div className="h-full rounded-full bg-gradient-to-l from-amber-400 to-indigo-600 transition-all" style={{ width: `${pct}%` }} />
        </div>
        {!loggedIn && (
          <p className="mt-2 text-xs text-slate-500">
            التقدم محفوظ على جهازك. <Link href="/login" className="font-bold text-indigo-700 underline">سجّل الدخول بجوجل</Link> لحفظه في حسابك.
          </p>
        )}
      </div>

      <div className="space-y-4">
        {units.map((u, ui) => {
          const uDone = u.lessons.filter((l) => done.has(l.id)).length;
          return (
            <details key={u.id} open={ui === 0} className="group overflow-hidden rounded-2xl border border-indigo-100 bg-white">
              <summary className="flex cursor-pointer items-center gap-3 bg-indigo-50/60 px-5 py-4 hover:bg-indigo-50">
                <span className="grid h-8 w-8 place-items-center rounded-lg bg-indigo-700 text-sm font-black text-white">{ui + 1}</span>
                <div className="flex-1">
                  <h3 className="font-extrabold text-indigo-950">{u.title}</h3>
                  <p className="text-xs text-slate-500">
                    {u.part} • {u.lessons.length} درس • أنجزت {uDone}
                  </p>
                </div>
                <Link
                  href={`/assistant?subject=${subjectId}&lessons=${u.lessons.map((l) => l.id).join(",")}&mode=exam`}
                  onClick={(e) => e.stopPropagation()}
                  className="hidden rounded-lg bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900 hover:bg-amber-200 sm:inline"
                >
                  امتحان على الوحدة
                </Link>
                <span className="text-indigo-700 transition group-open:rotate-180">▾</span>
              </summary>
              <ul className="divide-y divide-slate-100">
                {u.lessons.map((l) => {
                  const isDone = done.has(l.id);
                  const open = openLesson === l.id;
                  return (
                    <li key={l.id} className="px-5 py-3">
                      <div className="flex flex-wrap items-center gap-3">
                        <input
                          type="checkbox"
                          checked={isDone}
                          onChange={() => toggle(l.id)}
                          aria-label={`تم إنجاز ${l.title}`}
                          className="h-5 w-5 accent-indigo-700"
                        />
                        <span className={`flex-1 font-semibold ${isDone ? "text-slate-400 line-through" : "text-slate-800"}`}>{l.title}</span>
                        <div className="flex flex-wrap gap-2 text-xs font-bold">
                          <button
                            onClick={() => setOpenLesson(open ? null : l.id)}
                            className="rounded-lg bg-rose-50 px-3 py-1.5 text-rose-700 hover:bg-rose-100"
                          >
                            🎥 محاضرات ({teachers.length})
                          </button>
                          <Link
                            href={`/assistant?subject=${subjectId}&lessons=${l.id}&mode=summary`}
                            className="rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-800 hover:bg-indigo-100"
                          >
                            ✨ لخّص
                          </Link>
                          <Link
                            href={`/assistant?subject=${subjectId}&lessons=${l.id}&mode=exam`}
                            className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-800 hover:bg-emerald-100"
                          >
                            📝 امتحنّي
                          </Link>
                        </div>
                      </div>
                      {open && (
                        <div className="mt-3 flex flex-wrap gap-2 rounded-xl bg-slate-50 p-3">
                          {teachers.map((t) => (
                            <a
                              key={t.id}
                              href={lectureLink(t, l.title, grade)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full border border-rose-200 bg-white px-3 py-1 text-xs font-semibold text-rose-700 hover:bg-rose-50"
                            >
                              ▶ {t.name}
                            </a>
                          ))}
                          <p className="w-full text-[11px] text-slate-500">
                            تفتح الروابط نتائج يوتيوب لمحاضرة المدرس عن هذا الدرس تحديدًا.
                          </p>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            </details>
          );
        })}
      </div>
    </div>
  );
}
