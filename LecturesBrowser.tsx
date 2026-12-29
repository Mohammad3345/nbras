"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import type { GradeId, Subject } from "@/data/curriculum";
import { lectureLink, type Teacher } from "@/data/teachers";
import { Avatar } from "./Avatar";

export function LecturesBrowser({
  subjects,
  teachers,
  initialSubject,
  initialTeacher,
}: {
  subjects: Subject[];
  teachers: Teacher[];
  initialSubject?: string;
  initialTeacher?: string;
}) {
  const startSubject = subjects.find((s) => s.id === initialSubject) ?? subjects.find((s) => s.units.length > 0)!;
  const [grade, setGrade] = useState<GradeId>(startSubject.grade);
  const [subjectId, setSubjectId] = useState(startSubject.id);
  const [teacherId, setTeacherId] = useState(initialTeacher ?? "all");
  const [q, setQ] = useState("");

  const gradeSubjects = useMemo(() => subjects.filter((s) => s.grade === grade && s.units.length > 0), [subjects, grade]);
  const subject = subjects.find((s) => s.id === subjectId) ?? gradeSubjects[0];
  const subjectTeachers = useMemo(() => teachers.filter((t) => subject && t.subjects.includes(subject.key)), [teachers, subject]);
  const activeTeachers = teacherId === "all" ? subjectTeachers : subjectTeachers.filter((t) => t.id === teacherId);

  function pickGrade(g: GradeId) {
    setGrade(g);
    const first = subjects.find((s) => s.grade === g && s.units.length > 0);
    if (first) setSubjectId(first.id);
    setTeacherId("all");
  }

  const total = subject ? subject.units.reduce((n, u) => n + u.lessons.length, 0) * activeTeachers.length : 0;

  return (
    <div>
      <div className="rounded-2xl border border-indigo-100 bg-white p-4">
        <div className="flex flex-wrap items-center gap-2">
          {(["bac2", "sec3"] as GradeId[]).map((g) => (
            <button
              key={g}
              onClick={() => pickGrade(g)}
              className={`rounded-full px-5 py-2 text-sm font-extrabold transition ${grade === g ? "bg-indigo-700 text-white" : "bg-indigo-50 text-indigo-800 hover:bg-indigo-100"}`}
            >
              {g === "bac2" ? "🎓 تانية بكالوريا" : "🏆 تالتة ثانوي"}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {gradeSubjects.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                setSubjectId(s.id);
                setTeacherId("all");
              }}
              className={`rounded-lg border px-3 py-1.5 text-sm font-bold transition ${subjectId === s.id ? "border-amber-400 bg-amber-100 text-amber-900" : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"}`}
            >
              {s.icon} {s.name}
            </button>
          ))}
        </div>
      </div>

      {subject && (
        <>
          <div className="mt-6">
            <h2 className="mb-2 text-lg font-black text-indigo-950">المدرسون ({subjectTeachers.length})</h2>
            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => setTeacherId("all")}
                className={`rounded-xl border px-4 py-2 text-sm font-bold ${teacherId === "all" ? "border-indigo-600 bg-indigo-700 text-white" : "border-slate-200 bg-white hover:bg-slate-50"}`}
              >
                كل المدرسين
              </button>
              {subjectTeachers.map((t) => (
                <button
                  key={t.id}
                  onClick={() => setTeacherId(t.id)}
                  className={`flex items-center gap-2 rounded-xl border py-1 pl-4 pr-1 text-sm font-bold transition ${teacherId === t.id ? "border-indigo-600 bg-indigo-700 text-white" : "border-slate-200 bg-white hover:bg-slate-50"}`}
                >
                  <Avatar teacher={t} size={36} />
                  {t.name}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="ابحث عن درس…"
              className="w-full max-w-sm rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <span className="text-sm font-semibold text-slate-500">{total} رابط محاضرة</span>
            <Link href={`/subjects/${subject.id}`} className="text-sm font-bold text-indigo-700 underline">صفحة المادة</Link>
          </div>

          <div className="mt-4 space-y-5">
            {subject.units.map((u) => {
              const lessons = u.lessons.filter((l) => !q.trim() || l.title.includes(q.trim()));
              if (!lessons.length) return null;
              return (
                <section key={u.id} className="overflow-hidden rounded-2xl border border-indigo-100 bg-white">
                  <h3 className="bg-indigo-50 px-5 py-3 font-extrabold text-indigo-950">
                    {u.title} <span className="text-xs font-semibold text-slate-500">• {u.part}</span>
                  </h3>
                  <ul className="divide-y divide-slate-100">
                    {lessons.map((l) => (
                      <li key={l.id} className="flex flex-wrap items-center gap-2 px-5 py-3">
                        <span className="min-w-[14rem] flex-1 font-semibold text-slate-800">{l.title}</span>
                        <div className="flex flex-wrap gap-2">
                          {activeTeachers.map((t) => (
                            <a
                              key={t.id}
                              href={lectureLink(t, l.title, subject.grade)}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-bold text-rose-700 hover:bg-rose-100"
                            >
                              ▶ {t.name}
                            </a>
                          ))}
                        </div>
                      </li>
                    ))}
                  </ul>
                </section>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
