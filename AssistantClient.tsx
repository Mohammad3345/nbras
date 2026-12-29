"use client";

import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { GRADES, SUBJECTS, type GradeId } from "@/data/curriculum";
import { Markdown } from "./Markdown";

type Mode = "summary" | "exam" | "ask";
type Q =
  | { type: "mcq"; q: string; options: string[]; answer: number; explanation: string }
  | { type: "essay"; q: string; modelAnswer: string; marks: number };
type Exam = { title: string; questions: Q[]; source: "ai" | "local" };
type Msg = { role: "user" | "assistant"; content: string };

const MODES: { id: Mode; label: string; icon: string }[] = [
  { id: "summary", label: "تلخيص درس", icon: "📝" },
  { id: "exam", label: "إنشاء امتحان", icon: "🎯" },
  { id: "ask", label: "اسأل نبراس", icon: "💬" },
];

export function AssistantClient({
  loggedIn,
  initialSubject,
  initialLessons,
  initialMode,
}: {
  loggedIn: boolean;
  initialSubject?: string;
  initialLessons: string[];
  initialMode?: Mode;
}) {
  const firstSubject = SUBJECTS.find((s) => s.id === initialSubject) ?? SUBJECTS[0];
  const [mode, setMode] = useState<Mode>(initialMode ?? "summary");
  const [gradeId, setGradeId] = useState<GradeId>(firstSubject.grade);
  const [subjectId, setSubjectId] = useState(firstSubject.id);
  const [lessons, setLessons] = useState<Set<string>>(new Set(initialLessons));
  const [topic, setTopic] = useState("");
  const [length, setLength] = useState("medium");
  const [count, setCount] = useState(10);
  const [difficulty, setDifficulty] = useState("متوسط");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [summary, setSummary] = useState<{ text: string; source: string } | null>(null);
  const [exam, setExam] = useState<Exam | null>(null);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [graded, setGraded] = useState(false);
  const [shown, setShown] = useState<Set<number>>(new Set());
  const [chat, setChat] = useState<Msg[]>([]);
  const [question, setQuestion] = useState("");
  const [saveMsg, setSaveMsg] = useState("");
  const outRef = useRef<HTMLDivElement>(null);

  const subject = SUBJECTS.find((s) => s.id === subjectId) ?? firstSubject;
  const gradeSubjects = useMemo(() => SUBJECTS.filter((s) => s.grade === gradeId), [gradeId]);

  function changeGrade(g: GradeId) {
    setGradeId(g);
    const first = SUBJECTS.find((s) => s.grade === g)!;
    setSubjectId(first.id);
    setLessons(new Set());
  }
  function changeSubject(id: string) {
    setSubjectId(id);
    setLessons(new Set());
  }
  function toggleLesson(id: string) {
    setLessons((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });
  }
  function toggleUnit(ids: string[]) {
    setLessons((p) => {
      const n = new Set(p);
      const all = ids.every((i) => n.has(i));
      ids.forEach((i) => (all ? n.delete(i) : n.add(i)));
      return n;
    });
  }

  const payload = () => ({
    gradeId,
    subjectId,
    lessonIds: [...lessons],
    topic,
  });

  async function post(body: object) {
    const r = await fetch("/api/ai", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const data = await r.json();
    if (!r.ok) throw new Error(data.error || "حدث خطأ");
    return data;
  }

  async function run() {
    setError("");
    setSaveMsg("");
    if (mode !== "ask" && lessons.size === 0 && topic.trim().length < 2) {
      setError("اختر درسًا واحدًا على الأقل أو اكتب موضوعًا في الخانة.");
      return;
    }
    setLoading(true);
    try {
      if (mode === "summary") {
        setSummary(null);
        const d = await post({ action: "summary", ...payload(), length });
        setSummary({ text: d.text, source: d.source });
      } else if (mode === "exam") {
        setExam(null);
        setAnswers({});
        setGraded(false);
        setShown(new Set());
        const d = await post({ action: "exam", ...payload(), count, difficulty });
        setExam(d.exam);
      } else {
        const q = question.trim();
        if (!q) {
          setError("اكتب سؤالك أولًا.");
          setLoading(false);
          return;
        }
        const next: Msg[] = [...chat, { role: "user", content: q }];
        setChat(next);
        setQuestion("");
        const d = await post({ action: "ask", ...payload(), messages: next });
        setChat([...next, { role: "assistant", content: d.text }]);
      }
      setTimeout(() => outRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 100);
    } catch (e) {
      setError(e instanceof Error ? e.message : "حدث خطأ");
    } finally {
      setLoading(false);
    }
  }

  async function save(kind: "summary" | "exam" | "answer", title: string, content: string) {
    setSaveMsg("");
    const r = await fetch("/api/saved", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, title, content, gradeId, subjectId }),
    });
    setSaveMsg(r.ok ? "✅ تم الحفظ في حسابك" : "تعذّر الحفظ");
  }

  const score = exam
    ? exam.questions.reduce((n, q, i) => (q.type === "mcq" && answers[i] === q.answer ? n + 1 : n), 0)
    : 0;
  const mcqTotal = exam ? exam.questions.filter((q) => q.type === "mcq").length : 0;
  const lessonTitle = [...lessons].length
    ? subject.units.flatMap((u) => u.lessons).filter((l) => lessons.has(l.id)).map((l) => l.title).slice(0, 2).join("، ")
    : topic;

  return (
    <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
      <aside className="space-y-4 rounded-2xl border border-indigo-100 bg-white p-5 lg:sticky lg:top-20 lg:self-start">
        <div className="grid grid-cols-3 gap-2">
          {MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => {
                setMode(m.id);
                setError("");
              }}
              className={`rounded-xl px-2 py-3 text-center text-xs font-extrabold transition ${mode === m.id ? "bg-indigo-700 text-white shadow" : "bg-indigo-50 text-indigo-900 hover:bg-indigo-100"}`}
            >
              <div className="text-xl">{m.icon}</div>
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2">
          {GRADES.map((g) => (
            <button
              key={g.id}
              onClick={() => changeGrade(g.id)}
              className={`flex-1 rounded-lg border px-2 py-2 text-xs font-bold ${gradeId === g.id ? "border-amber-400 bg-amber-100 text-amber-900" : "border-slate-200 hover:bg-slate-50"}`}
            >
              {g.short}
            </button>
          ))}
        </div>

        <label className="block text-xs font-extrabold text-slate-600">
          المادة
          <select
            value={subjectId}
            onChange={(e) => changeSubject(e.target.value)}
            className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold"
          >
            {gradeSubjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.icon} {s.name}
              </option>
            ))}
          </select>
        </label>

        {mode !== "ask" && subject.units.length > 0 && (
          <div>
            <p className="mb-1 text-xs font-extrabold text-slate-600">الدروس ({lessons.size} محدد)</p>
            <div className="max-h-72 space-y-2 overflow-y-auto rounded-lg border border-slate-200 p-2">
              {subject.units.map((u) => {
                const ids = u.lessons.map((l) => l.id);
                const allOn = ids.every((i) => lessons.has(i));
                return (
                  <div key={u.id}>
                    <label className="flex cursor-pointer items-center gap-2 rounded bg-indigo-50 px-2 py-1 text-xs font-extrabold text-indigo-900">
                      <input type="checkbox" checked={allOn} onChange={() => toggleUnit(ids)} className="accent-indigo-700" />
                      {u.title}
                    </label>
                    <div className="mt-1 space-y-0.5 pr-4">
                      {u.lessons.map((l) => (
                        <label key={l.id} className="flex cursor-pointer items-start gap-2 text-xs text-slate-700">
                          <input type="checkbox" checked={lessons.has(l.id)} onChange={() => toggleLesson(l.id)} className="mt-1 accent-indigo-700" />
                          {l.title}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {mode !== "ask" && (
          <label className="block text-xs font-extrabold text-slate-600">
            {subject.units.length ? "أو اكتب موضوعًا إضافيًا" : "اكتب عنوان الدرس / الموضوع"}
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="مثال: قانون كولوم"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold"
            />
          </label>
        )}

        {mode === "summary" && (
          <label className="block text-xs font-extrabold text-slate-600">
            طول الملخص
            <select value={length} onChange={(e) => setLength(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold">
              <option value="short">مختصر</option>
              <option value="medium">متوسط</option>
              <option value="detailed">مفصّل</option>
            </select>
          </label>
        )}

        {mode === "exam" && (
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-xs font-extrabold text-slate-600">
              عدد الأسئلة
              <select value={count} onChange={(e) => setCount(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold">
                {[6, 8, 10, 12, 16, 20].map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-xs font-extrabold text-slate-600">
              المستوى
              <select value={difficulty} onChange={(e) => setDifficulty(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold">
                <option>سهل</option>
                <option>متوسط</option>
                <option>صعب</option>
              </select>
            </label>
            <p className="col-span-2 text-[11px] text-slate-500">بنظام الوزارة: 50% اختيار من متعدد + 50% مقالي.</p>
          </div>
        )}

        {mode === "ask" && (
          <label className="block text-xs font-extrabold text-slate-600">
            سؤالك
            <textarea
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              rows={4}
              placeholder="اشرح لي الفرق بين الاستعارة والتشبيه…"
              className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              onKeyDown={(e) => {
                if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) run();
              }}
            />
          </label>
        )}

        {error && <p className="rounded-lg bg-rose-50 p-2 text-sm font-semibold text-rose-700">{error}</p>}

        <button
          onClick={run}
          disabled={loading}
          className="w-full rounded-xl bg-gradient-to-l from-amber-400 to-amber-500 py-3 font-black text-indigo-950 shadow hover:from-amber-300 disabled:opacity-60"
        >
          {loading ? "نبراس يفكّر…" : mode === "summary" ? "✨ لخّص الآن" : mode === "exam" ? "🎯 أنشئ الامتحان" : "إرسال"}
        </button>
      </aside>

      <section ref={outRef} className="min-h-[24rem] rounded-2xl border border-indigo-100 bg-white p-6">
        {loading && (
          <div className="flex items-center gap-3 text-indigo-800">
            <span className="flex gap-1 text-3xl">
              <span className="dot">●</span>
              <span className="dot">●</span>
              <span className="dot">●</span>
            </span>
            <p className="font-bold">يجهّز نبراس إجابتك… قد يستغرق ذلك حتى دقيقة.</p>
          </div>
        )}

        {!loading && mode === "summary" && !summary && <Empty text="اختر الدروس ثم اضغط «لخّص الآن» لتحصل على ملخص منظّم بالمفاهيم والقوانين والأسئلة المتوقعة." />}
        {!loading && mode === "summary" && summary && (
          <div>
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-indigo-950">ملخص: {lessonTitle || subject.name}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${summary.source === "ai" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {summary.source === "ai" ? "بالذكاء الاصطناعي" : "وضع احتياطي"}
              </span>
              <span className="mr-auto" />
              <SaveButton loggedIn={loggedIn} onSave={() => save("summary", `ملخص: ${lessonTitle || subject.name}`, summary.text)} />
            </div>
            {saveMsg && <p className="mb-2 text-sm font-bold text-emerald-700">{saveMsg}</p>}
            <Markdown text={summary.text} />
            <Disclaimer />
          </div>
        )}

        {!loading && mode === "exam" && !exam && <Empty text="اختر الدروس وعدد الأسئلة ثم اضغط «أنشئ الامتحان». ستصحّح الأسئلة الاختيارية فورًا وتعرض لك الإجابات النموذجية للمقالي." />}
        {!loading && mode === "exam" && exam && (
          <div>
            <div className="mb-4 flex flex-wrap items-center gap-2">
              <h2 className="text-xl font-black text-indigo-950">{exam.title}</h2>
              <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${exam.source === "ai" ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                {exam.source === "ai" ? "بالذكاء الاصطناعي" : "وضع احتياطي"}
              </span>
              <span className="mr-auto" />
              <SaveButton loggedIn={loggedIn} onSave={() => save("exam", exam.title, JSON.stringify(exam))} />
            </div>
            {saveMsg && <p className="mb-2 text-sm font-bold text-emerald-700">{saveMsg}</p>}
            {exam.source === "local" && (
              <p className="mb-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                ⚠️ تعذّر الوصول للذكاء الاصطناعي، فتم إنشاء اختبار تدريبي من فهرس المنهج. أعد المحاولة بعد قليل للحصول على أسئلة محتوى حقيقية.
              </p>
            )}
            <ol className="space-y-5">
              {exam.questions.map((q, i) => (
                <li key={i} className="rounded-xl border border-slate-200 p-4">
                  <p className="font-extrabold text-slate-900">
                    <span className="ml-2 rounded-md bg-indigo-700 px-2 py-0.5 text-xs text-white">{i + 1}</span>
                    {q.q}
                    {q.type === "essay" && <span className="mr-2 text-xs font-semibold text-slate-500">({q.marks} درجات)</span>}
                  </p>
                  {q.type === "mcq" ? (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {q.options.map((o, oi) => {
                        const chosen = answers[i] === oi;
                        const correct = graded && oi === q.answer;
                        const wrong = graded && chosen && oi !== q.answer;
                        return (
                          <label
                            key={oi}
                            className={`flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-sm font-semibold ${
                              correct ? "border-emerald-500 bg-emerald-50" : wrong ? "border-rose-500 bg-rose-50" : chosen ? "border-indigo-500 bg-indigo-50" : "border-slate-200 hover:bg-slate-50"
                            }`}
                          >
                            <input
                              type="radio"
                              name={`q${i}`}
                              disabled={graded}
                              checked={chosen}
                              onChange={() => setAnswers((p) => ({ ...p, [i]: oi }))}
                              className="accent-indigo-700"
                            />
                            {o}
                          </label>
                        );
                      })}
                      {graded && q.explanation && <p className="col-span-full rounded-lg bg-slate-50 p-2 text-xs leading-6 text-slate-700">💡 {q.explanation}</p>}
                    </div>
                  ) : (
                    <div className="mt-2">
                      <button
                        onClick={() =>
                          setShown((p) => {
                            const n = new Set(p);
                            if (n.has(i)) n.delete(i);
                            else n.add(i);
                            return n;
                          })
                        }
                        className="rounded-lg bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-800 hover:bg-indigo-100"
                      >
                        {shown.has(i) ? "إخفاء الإجابة النموذجية" : "أظهر الإجابة النموذجية"}
                      </button>
                      {shown.has(i) && <div className="mt-2 rounded-lg bg-emerald-50 p-3 text-sm leading-7 text-emerald-900">{q.modelAnswer}</div>}
                    </div>
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!graded ? (
                <button onClick={() => setGraded(true)} className="rounded-xl bg-indigo-700 px-6 py-2.5 font-extrabold text-white hover:bg-indigo-800">
                  ✅ صحّح الاختيارات
                </button>
              ) : (
                <div className="rounded-xl bg-emerald-100 px-5 py-2.5 font-black text-emerald-900">
                  نتيجتك في الاختيار من متعدد: {score} / {mcqTotal}
                </div>
              )}
              <button onClick={run} className="rounded-xl bg-amber-100 px-5 py-2.5 font-bold text-amber-900 hover:bg-amber-200">
                🔄 امتحان جديد
              </button>
            </div>
            <Disclaimer />
          </div>
        )}

        {!loading && mode === "ask" && (
          <div>
            {chat.length === 0 && <Empty text="اسأل نبراس عن أي نقطة في المادة: شرح فكرة، حل مسألة، أو الفرق بين مفهومين." />}
            <div className="space-y-4">
              {chat.map((m, i) => (
                <div key={i} className={`rounded-2xl p-4 ${m.role === "user" ? "mr-8 bg-indigo-50" : "ml-8 border border-amber-200 bg-amber-50/50"}`}>
                  <p className="mb-1 text-xs font-extrabold text-slate-500">{m.role === "user" ? "أنت" : "🪔 نبراس"}</p>
                  {m.role === "user" ? <p className="leading-8">{m.content}</p> : <Markdown text={m.content} />}
                  {m.role === "assistant" && loggedIn && (
                    <button onClick={() => save("answer", chat[i - 1]?.content.slice(0, 80) ?? "إجابة", `${chat[i - 1]?.content ?? ""}\n\n${m.content}`)} className="mt-2 text-xs font-bold text-indigo-700 underline">
                      حفظ في حسابي
                    </button>
                  )}
                </div>
              ))}
            </div>
            {saveMsg && <p className="mt-2 text-sm font-bold text-emerald-700">{saveMsg}</p>}
            {chat.length > 0 && <Disclaimer />}
          </div>
        )}
      </section>
    </div>
  );
}

function Empty({ text }: { text: string }) {
  return (
    <div className="grid place-items-center py-16 text-center">
      <div className="text-6xl">🪔</div>
      <p className="mt-3 max-w-md leading-8 text-slate-600">{text}</p>
    </div>
  );
}

function Disclaimer() {
  return (
    <p className="mt-6 rounded-lg bg-slate-50 p-3 text-xs leading-6 text-slate-500">
      الذكاء الاصطناعي قد يخطئ. راجع المعلومات دائمًا مع كتاب الوزارة، ولا تعتمد عليه وحده في المذاكرة.
    </p>
  );
}

function SaveButton({ loggedIn, onSave }: { loggedIn: boolean; onSave: () => void }) {
  if (!loggedIn) {
    return (
      <Link href="/login" className="rounded-lg bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-200">
        سجّل الدخول للحفظ
      </Link>
    );
  }
  return (
    <button onClick={onSave} className="rounded-lg bg-indigo-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-indigo-800">
      💾 حفظ
    </button>
  );
}
