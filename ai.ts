import { GRADES, getSubject, type Subject, type Unit } from "@/data/curriculum";

export type AiContext = {
  gradeName: string;
  subject: Subject | null;
  subjectName: string;
  units: Unit[];
  lessonTitles: string[];
  topic: string;
};

export function buildContext(input: {
  gradeId?: string;
  subjectId?: string;
  lessonIds?: string[];
  topic?: string;
}): AiContext {
  const subject = input.subjectId ? getSubject(input.subjectId) ?? null : null;
  const grade = GRADES.find((g) => g.id === (input.gradeId ?? subject?.grade));
  const ids = new Set(input.lessonIds ?? []);
  const units: Unit[] = [];
  const titles: string[] = [];
  if (subject) {
    for (const u of subject.units) {
      const picked = u.lessons.filter((l) => ids.has(l.id));
      if (picked.length) {
        units.push(u);
        titles.push(...picked.map((l) => l.title));
      }
    }
  }
  return {
    gradeName: grade?.name ?? "المرحلة الثانوية",
    subject,
    subjectName: subject?.name ?? "مادة دراسية",
    units,
    lessonTitles: titles,
    topic: (input.topic ?? "").trim().slice(0, 400),
  };
}

function scopeText(ctx: AiContext) {
  const parts: string[] = [];
  if (ctx.lessonTitles.length) parts.push(`الدروس: ${ctx.lessonTitles.join("، ")}`);
  if (ctx.units.length) parts.push(`الوحدات/الفصول: ${ctx.units.map((u) => u.title).join("، ")}`);
  if (ctx.topic) parts.push(`موضوع إضافي يحدده الطالب: ${ctx.topic}`);
  return parts.join("\n");
}

const SYSTEM = `أنت «نبراس»، مساعد تعليمي ذكي لطلاب الثانوية المصرية، تعتمد على منهج وزارة التربية والتعليم والتعليم الفني المصرية (كتب العام الدراسي 2026/2027) للصف الثاني الثانوي بنظام البكالوريا المصرية وللصف الثالث الثانوي (الثانوية العامة).
قواعدك: اكتب بالعربية الفصحى المبسطة؛ كن دقيقًا ولا تختلق معلومات أو أرقامًا؛ إذا لم تكن متأكدًا من تفصيلة في الكتاب فاذكر ذلك صراحة ونبّه الطالب لمراجعة كتاب الوزارة؛ استخدم المصطلحات العلمية الصحيحة؛ وإذا كانت المادة علمية فاكتب القوانين مع وحدات القياس.
مهم جدًا للتنسيق: لا تستخدم LaTeX ولا علامة $ إطلاقًا؛ اكتب المعادلات نصًا عاديًا داخل علامتي backtick مثل: \`F = k × q1 × q2 / r²\` واستخدم الرموز مثل ² و√ و× و÷ و≈ و≤.`;

export type ChatMessage = { role: "system" | "user" | "assistant"; content: string };

let freeQueue: Promise<unknown> = Promise.resolve();
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function requestOnce(messages: ChatMessage[], maxTokens: number, signal: AbortSignal): Promise<Response> {
  const key = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (key) {
    const base = (process.env.AI_BASE_URL || "https://api.openai.com/v1").replace(/\/$/, "");
    const model = process.env.AI_MODEL || "gpt-4o-mini";
    return fetch(`${base}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
      body: JSON.stringify({ model, messages, temperature: 0.4, max_tokens: maxTokens }),
      signal,
    });
  }
  // وضع مجاني بدون مفتاح (Pollinations): محدود بطلب واحد كل ~45 ثانية؛ يُنصح بإضافة AI_API_KEY للإنتاج
  return fetch("https://text.pollinations.ai/openai", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "openai", messages, temperature: 0.4 }),
    signal,
  });
}

async function runLLM(messages: ChatMessage[], maxTokens: number): Promise<string> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 100_000);
  try {
    let res = await requestOnce(messages, maxTokens, controller.signal);
    if (res.status === 402 || res.status === 429) {
      const body = await res.text();
      const wait = Number(body.match(/Retry after (\d+)s/)?.[1] ?? 0);
      if (wait > 0 && wait <= 50) {
        await sleep((wait + 1) * 1000);
        res = await requestOnce(messages, maxTokens, controller.signal);
      }
    }
    if (!res.ok) throw new Error(`LLM ${res.status}`);
    const data = (await res.json()) as { choices?: { message?: { content?: string } }[] };
    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new Error("empty");
    return text;
  } finally {
    clearTimeout(timer);
  }
}

export async function callLLM(messages: ChatMessage[], opts: { maxTokens?: number } = {}): Promise<string> {
  const maxTokens = opts.maxTokens ?? 2500;
  if (process.env.AI_API_KEY || process.env.OPENAI_API_KEY) return runLLM(messages, maxTokens);
  // بدون مفتاح: نُسلسل الطلبات حتى لا نتجاوز حدّ الخدمة المجانية
  const job = freeQueue.then(() => runLLM(messages, maxTokens));
  freeQueue = job.catch(() => undefined);
  return job;
}

// ---------------- ملخص ----------------
export type SummaryLength = "short" | "medium" | "detailed";

export async function aiSummary(ctx: AiContext, length: SummaryLength) {
  const lenText = { short: "مختصر في نحو 10 أسطر", medium: "متوسط الطول", detailed: "مفصّل وشامل" }[length];
  const user = `لخّص للطالب الدرس/الدروس التالية في مادة «${ctx.subjectName}» (${ctx.gradeName}) تلخيصًا ${lenText}.
${scopeText(ctx)}

استخدم هذا التنسيق (Markdown) بالضبط:
## الفكرة العامة
## أهم المفاهيم والتعريفات
## القوانين والعلاقات أو الحقائق الأساسية (قائمة نقطية؛ وللمواد العلمية اكتب القانون مع وحدة القياس)
## أخطاء شائعة ينبغي تجنبها
## أسئلة متوقعة في الامتحان (3 أسئلة اختيار من متعدد و2 مقالية بدون إجابات)
## نصيحة سريعة للمذاكرة`;
  return callLLM([{ role: "system", content: SYSTEM }, { role: "user", content: user }]);
}

export function localSummary(ctx: AiContext): string {
  const where = ctx.subject
    ? `هذا المحتوى ضمن كتاب «${ctx.subject.name}» الصادر عن وزارة التربية والتعليم (${ctx.gradeName}).`
    : "";
  const lessons = ctx.lessonTitles.length ? ctx.lessonTitles : ctx.topic ? [ctx.topic] : ["الموضوع المطلوب"];
  return `> ⚠️ المساعد يعمل الآن في **الوضع الاحتياطي** لتعذر الوصول لخدمة الذكاء الاصطناعي. هذه خطة مراجعة منظمة من فهرس المنهج، وليست ملخصًا لمحتوى الدرس نفسه. أعد المحاولة بعد قليل للحصول على تلخيص كامل.

## خريطة المراجعة
${where}
${ctx.units.map((u) => `- **${u.title}** (${u.part})`).join("\n")}

## الدروس المطلوبة
${lessons.map((l, i) => `${i + 1}. ${l}`).join("\n")}

## كيف تذاكر هذا الدرس في 5 خطوات
1. اقرأ أهداف الدرس وعناوينه الجانبية في كتاب الوزارة أولًا.
2. دوّن التعريفات والمصطلحات بخط واضح في ورقة مستقلة.
3. للمواد العلمية: اكتب كل قانون مع وحدات قياسه، ثم حل أمثلة الكتاب وأنت تغطي الحل.
4. حل أسئلة نهاية الدرس، ثم صنّف أخطاءك.
5. اختبر نفسك بامتحان قصير من تبويب «إنشاء امتحان».

## أسئلة ذاتية للمراجعة
${lessons.map((l) => `- عرّف أهم مفاهيم «${l}» بأسلوبك، وعلّل أهميتها.\n- قارن بين فكرتين من «${l}» وأعطِ مثالًا.`).join("\n")}`;
}

// ---------------- امتحان ----------------
export type ExamQuestion =
  | { type: "mcq"; q: string; options: string[]; answer: number; explanation: string }
  | { type: "essay"; q: string; modelAnswer: string; marks: number };

export type Exam = { title: string; questions: ExamQuestion[]; source: "ai" | "local" };

export async function aiExam(ctx: AiContext, count: number, difficulty: string): Promise<Exam> {
  const mcq = Math.ceil(count / 2);
  const essay = count - mcq;
  const user = `ضع امتحانًا في مادة «${ctx.subjectName}» (${ctx.gradeName}) بمستوى ${difficulty} وفق نظام الامتحانات الجديد (50% اختيار من متعدد و50% مقالي).
${scopeText(ctx)}

المطلوب: ${mcq} أسئلة اختيار من متعدد (4 خيارات لكل سؤال وإجابة صحيحة واحدة) و${essay} أسئلة مقالية.
أجب بـ JSON صالح فقط بدون أي نص قبله أو بعده وبدون علامات \`\`\` وبهذا الشكل:
{"title":"عنوان الامتحان","questions":[
 {"type":"mcq","q":"نص السؤال","options":["أ","ب","ج","د"],"answer":0,"explanation":"سبب الإجابة الصحيحة"},
 {"type":"essay","q":"نص السؤال","modelAnswer":"الإجابة النموذجية بالتفصيل","marks":5}
]}
"answer" هو رقم الخيار الصحيح (0 إلى 3). تأكد من صحة المعلومات العلمية وأن الأسئلة من محتوى الدروس المحددة فقط.`;
  const raw = await callLLM([{ role: "system", content: SYSTEM }, { role: "user", content: user }], { maxTokens: 3500 });
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end < 0) throw new Error("bad json");
  const parsed = JSON.parse(raw.slice(start, end + 1)) as { title?: string; questions?: unknown[] };
  const qs: ExamQuestion[] = [];
  for (const item of parsed.questions ?? []) {
    const it = item as Record<string, unknown>;
    if (it.type === "mcq" && Array.isArray(it.options) && it.options.length >= 2 && typeof it.q === "string") {
      const options = (it.options as unknown[]).map(String).slice(0, 4);
      const answer = Math.min(Math.max(Number(it.answer) || 0, 0), options.length - 1);
      qs.push({ type: "mcq", q: it.q, options, answer, explanation: String(it.explanation ?? "") });
    } else if (it.type === "essay" && typeof it.q === "string") {
      qs.push({ type: "essay", q: it.q, modelAnswer: String(it.modelAnswer ?? ""), marks: Number(it.marks) || 5 });
    }
  }
  if (qs.length < 2) throw new Error("few questions");
  return { title: String(parsed.title || `امتحان ${ctx.subjectName}`), questions: qs, source: "ai" };
}

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function localExam(ctx: AiContext, count: number): Exam {
  const qs: ExamQuestion[] = [];
  const subject = ctx.subject;
  const mcqTarget = Math.ceil(count / 2);
  if (subject && subject.units.length > 1) {
    const pool = subject.units.flatMap((u) => u.lessons.map((l) => ({ l: l.title, u: u.title })));
    const scope = ctx.units.length ? ctx.units : subject.units;
    for (const unit of shuffle(scope)) {
      if (qs.length >= mcqTarget) break;
      const lesson = shuffle(unit.lessons)[0];
      if (!lesson) continue;
      const others = [...new Set(pool.filter((p) => p.u !== unit.title).map((p) => p.u))];
      if (others.length < 3) continue;
      const options = shuffle([unit.title, ...shuffle(others).slice(0, 3)]);
      qs.push({
        type: "mcq",
        q: `يتبع درس «${lesson.title}» في كتاب ${subject.name}:`,
        options,
        answer: options.indexOf(unit.title),
        explanation: `الدرس ضمن «${unit.title}» بحسب فهرس كتاب الوزارة.`,
      });
    }
  }
  const lessons = ctx.lessonTitles.length ? ctx.lessonTitles : ctx.topic ? [ctx.topic] : [subject?.name ?? "المادة"];
  let i = 0;
  while (qs.length < count) {
    const l = lessons[i % lessons.length];
    qs.push({
      type: "essay",
      q: [
        `اشرح بالتفصيل أهم ما درسته في «${l}» مع ذكر مثال.`,
        `علّل أهمية موضوع «${l}»، ثم اذكر نقطتين يمكن أن تُسأل عنهما في الامتحان.`,
        `لخّص «${l}» في فقرة من خمسة أسطر مستخدمًا مصطلحات الدرس.`,
        `اذكر ثلاث معلومات أساسية عن «${l}» ثم اربطها بتطبيق أو مثال من الحياة.`,
        `قارن بين فكرتين وردتا في «${l}» موضحًا أوجه الشبه والاختلاف.`,
      ][i % 5],
      modelAnswer: "راجع صفحات الدرس في كتاب الوزارة؛ الإجابة النموذجية الدقيقة تتطلب تفعيل الذكاء الاصطناعي الكامل.",
      marks: 5,
    });
    i++;
  }
  return { title: `اختبار تدريبي — ${ctx.subjectName}`, questions: qs.slice(0, count), source: "local" };
}

// ---------------- سؤال حر ----------------
export async function aiAsk(ctx: AiContext, history: ChatMessage[]) {
  const context = scopeText(ctx);
  const sys = `${SYSTEM}\nالمادة الحالية: ${ctx.subjectName} — ${ctx.gradeName}.${context ? `\n${context}` : ""}\nأجب عن سؤال الطالب بوضوح وبخطوات إن كان مسألة، ولا تتجاوز 250 كلمة ما لم يُطلب غير ذلك.`;
  return callLLM([{ role: "system", content: sys }, ...history.slice(-8)], { maxTokens: 1500 });
}
