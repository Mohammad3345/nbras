import Link from "next/link";
import { GRADES, SUBJECTS, lessonCount, subjectsOfGrade } from "@/data/curriculum";
import { TEACHERS, teachersFor } from "@/data/teachers";
import { Avatar } from "@/components/Avatar";

export const dynamic = "force-dynamic";

function stats() {
  const lessons = SUBJECTS.reduce((n, s) => n + lessonCount(s), 0);
  const lectures = SUBJECTS.reduce((n, s) => n + lessonCount(s) * teachersFor(s.key).length, 0);
  const books = SUBJECTS.reduce((n, s) => n + s.books.length, 0);
  return { subjects: SUBJECTS.length, lessons, lectures, books, teachers: TEACHERS.length };
}

const features = [
  { icon: "📚", title: "من كتب الوزارة مباشرة", text: "فهارس الدروس مبنية على كتب 2026/2027 الرسمية مع روابط تحميل PDF لكل مادة." },
  { icon: "🎥", title: "محاضرات مجانية مصنفة", text: "لكل درس محاضرات مدرسين مجانية، مصنفة حسب المادة والمدرس والوحدة." },
  { icon: "🧑‍🏫", title: "وجوه المدرسين", text: "تعرّف على المدرسين وقنواتهم، وتصفّح كل ما يشرحونه بضغطة واحدة." },
  { icon: "✨", title: "مساعد ذكي", text: "يلخّص الدرس، ينشئ امتحانًا بنظام 50% اختيار و50% مقالي، ويجيب عن أسئلتك." },
  { icon: "📘", title: "كتب خارجية", text: "الامتحان والأضواء والمعاصر والبرهان وغيرها لكل مادة، مع روابط البحث عنها." },
  { icon: "🔐", title: "الدخول بجوجل", text: "سجّل بحساب جوجل واحفظ ملخصاتك وامتحاناتك وتقدمك في المنهج." },
];

export default function HomePage() {
  const s = stats();
  const showcase = TEACHERS.filter((t) => !t.official).slice(0, 8);
  return (
    <>
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 md:grid-cols-[1.2fr_1fr] md:py-24">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1 text-sm font-semibold text-amber-200 ring-1 ring-white/20">
              🪔 منصة مجانية • عام دراسي 2026/2027
            </span>
            <h1 className="mt-5 text-5xl font-black leading-tight md:text-7xl">
              نبراس <span className="text-amber-300">منارتك</span> نحو التفوّق
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-8 text-indigo-100">
              كل ما يحتاجه طالب <b>تانية بكالوريا</b> و<b>تالتة ثانوي</b> في مكان واحد: دروس كتب الوزارة، محاضرات المدرسين المجانية،
              كتب خارجية، ومساعد ذكي يلخّص ويمتحنك.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/grades/bac2" className="rounded-xl bg-amber-400 px-6 py-3 font-extrabold text-indigo-950 shadow-lg shadow-amber-500/30 transition hover:bg-amber-300">
                🎓 ابدأ: تانية بكالوريا
              </Link>
              <Link href="/grades/sec3" className="rounded-xl bg-white/10 px-6 py-3 font-extrabold text-white ring-1 ring-white/30 transition hover:bg-white/20">
                🏆 تالتة ثانوي
              </Link>
              <Link href="/assistant" className="rounded-xl px-6 py-3 font-bold text-amber-200 hover:text-white">
                جرّب المساعد الذكي ✨
              </Link>
            </div>
          </div>
          <div className="glow floaty rounded-3xl bg-white/10 p-6 ring-1 ring-white/20 backdrop-blur">
            <p className="mb-4 text-sm font-bold text-amber-200">مدرسون يشرحون مجانًا</p>
            <div className="grid grid-cols-4 gap-3">
              {showcase.map((t) => (
                <Link key={t.id} href={`/teachers/${t.id}`} className="flex flex-col items-center gap-1 text-center" title={t.name}>
                  <Avatar teacher={t} size={56} />
                  <span className="line-clamp-1 text-[11px] text-indigo-100">{t.name.replace(/^(أ\.|د\.|م\.)\s*/, "")}</span>
                </Link>
              ))}
            </div>
            <Link href="/teachers" className="mt-5 block rounded-lg bg-white/10 py-2 text-center text-sm font-bold hover:bg-white/20">
              شاهد كل المدرسين ({s.teachers})
            </Link>
          </div>
        </div>
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 pb-10 md:grid-cols-4">
          {[
            [s.subjects, "مادة دراسية"],
            [s.lessons, "درس من كتب الوزارة"],
            [s.lectures, "رابط محاضرة مجانية"],
            [s.books, "كتاب وزاري PDF"],
          ].map(([n, l]) => (
            <div key={String(l)} className="rounded-2xl bg-white/10 p-4 text-center ring-1 ring-white/15">
              <div className="text-3xl font-black text-amber-300">{n}</div>
              <div className="text-sm text-indigo-100">{l}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14">
        <h2 className="text-3xl font-black text-indigo-950">اختر مرحلتك</h2>
        <p className="mt-1 text-slate-600">نفس الأدوات والمزايا لكل مرحلة.</p>
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {GRADES.map((g) => {
            const subs = subjectsOfGrade(g.id);
            return (
              <Link key={g.id} href={`/grades/${g.id}`} className="card-lift group rounded-3xl border border-indigo-100 bg-white p-7">
                <div className="flex items-start justify-between">
                  <span className="text-5xl">{g.icon}</span>
                  <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-800">{g.system}</span>
                </div>
                <h3 className="mt-4 text-2xl font-black text-indigo-950">{g.name}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{g.description}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {subs.map((x) => (
                    <span key={x.id} className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800">
                      {x.icon} {x.name}
                    </span>
                  ))}
                </div>
                <span className="mt-5 inline-block font-bold text-indigo-700 group-hover:text-amber-600">ادخل إلى المرحلة ←</span>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4">
        <h2 className="text-3xl font-black text-indigo-950">ماذا يقدّم نبراس؟</h2>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="card-lift rounded-2xl border border-indigo-100 bg-white p-6">
              <div className="text-3xl">{f.icon}</div>
              <h3 className="mt-3 text-lg font-extrabold text-indigo-950">{f.title}</h3>
              <p className="mt-1 text-sm leading-7 text-slate-600">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-4">
        <div className="hero-bg flex flex-col items-center gap-4 rounded-3xl p-10 text-center text-white md:flex-row md:text-right">
          <div className="flex-1">
            <h2 className="text-3xl font-black">مساعد نبراس الذكي ✨</h2>
            <p className="mt-2 max-w-2xl text-indigo-100">
              اختر المادة والدروس، واطلب <b>ملخصًا</b> منظمًا أو <b>امتحانًا تجريبيًا</b> بنفس نظام الوزارة (50% اختيار من متعدد + 50% مقالي)
              مع تصحيح فوري وشرح للإجابات.
            </p>
          </div>
          <Link href="/assistant" className="rounded-xl bg-amber-400 px-7 py-3 font-extrabold text-indigo-950 hover:bg-amber-300">
            جرّب الآن
          </Link>
        </div>
      </section>
    </>
  );
}
