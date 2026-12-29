import type { GradeId, SubjectKey } from "./curriculum";

export type Teacher = {
  id: string;
  name: string;
  channel: string;
  subjects: SubjectKey[];
  avatar: 1 | 2 | 3 | 4 | 5 | 6;
  bio: string;
  channelUrl?: string; // رابط قناة مؤكَّد إن وُجد
  official?: boolean;
};

const yt = (q: string) => `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}`;
const ytChannels = (q: string) =>
  `https://www.youtube.com/results?search_query=${encodeURIComponent(q)}&sp=EgIQAg%253D%253D`;

export function teacherChannelLink(t: Teacher) {
  return t.channelUrl ?? ytChannels(`${t.name} ${t.channel}`);
}

const MATH: SubjectKey[] = ["math", "applied"];

export const TEACHERS: Teacher[] = [
  {
    id: "madrasetna",
    name: "قناة مدرستنا",
    channel: "وزارة التربية والتعليم",
    subjects: ["arabic", "english", "history", "physics", "chemistry", "biology", "math", "applied", "geography", "statistics", "programming", "psychology"],
    avatar: 1,
    bio: "القناة الرسمية للوزارة على يوتيوب: دروس مجانية لكل المراحل حتى الصف الثالث الثانوي.",
    channelUrl: "https://www.youtube.com/@madrasetnatv",
    official: true,
  },
  // ----- العربية
  { id: "mohamed-salah", name: "أ. محمد صلاح", channel: "بسطهالك", subjects: ["arabic"], avatar: 2, bio: "شرح النحو والبلاغة والأدب بأسلوب مبسّط ومجاني للمرحلة الثانوية." },
  { id: "reda-elfarouk", name: "أ. رضا الفاروق", channel: "قناة اللواء التعليمية", subjects: ["arabic"], avatar: 4, bio: "من أشهر شارحي اللغة العربية على يوتيوب لطلاب الثانوية." },
  { id: "osama-ezzeldin", name: "أ. أسامة عز الدين", channel: "أسامة عز الدين", subjects: ["arabic"], avatar: 1, bio: "شرح النصوص والنحو والبلاغة مع تدريبات مجانية." },
  { id: "walid-mohsen", name: "أ. وليد محسن", channel: "وليد محسن", subjects: ["arabic"], avatar: 3, bio: "قناة متخصصة في اللغة العربية للثانوية العامة." },
  { id: "mohamed-safwat", name: "أ. محمد صفوت", channel: "محمد صفوت", subjects: ["arabic"], avatar: 2, bio: "شرح مبسّط لقواعد النحو والأدب والنصوص." },
  // ----- الإنجليزية
  { id: "hassan-elnaggar", name: "أ. حسن النجار", channel: "Hassan Elnaggar", subjects: ["english"], avatar: 3, bio: "شرح منهج اللغة الإنجليزية للثانوية بأسلوب سهل ومجاني." },
  { id: "hanin-ahmed", name: "م. حنين أحمد", channel: "Hanin Ahmed", subjects: ["english"], avatar: 5, bio: "قواعد ومفردات وتدريبات على أسئلة الامتحان." },
  { id: "hatem-samika", name: "أ. حاتم سميكة", channel: "حاتم سميكة", subjects: ["english"], avatar: 4, bio: "شرح اللغة الإنجليزية ومراجعات للثانوية العامة." },
  { id: "mohamed-eldeeb", name: "أ. محمد الديب", channel: "Mohamed Eldeeb", subjects: ["english"], avatar: 1, bio: "شرح وحل تدريبات اللغة الإنجليزية." },
  { id: "englishawy", name: "قناة إنجلشاوي", channel: "Englishawy", subjects: ["english"], avatar: 2, bio: "شرح منظّم لمنهج الإنجليزية ومراجعات الوحدات." },
  { id: "abdelhamid-hamed", name: "أ. عبد الحميد حامد", channel: "Fullmark In English", subjects: ["english"], avatar: 3, bio: "كورسات تأسيس ومراجعات شاملة في اللغة الإنجليزية." },
  // ----- الفيزياء
  { id: "abdelmaaboud", name: "أ. محمد عبد المعبود", channel: "Mr Mohamed AbdelMaaboud", subjects: ["physics"], avatar: 2, bio: "من أشهر قنوات الفيزياء المجانية للمرحلة الثانوية." },
  { id: "mahmoud-magdy", name: "أ. محمود مجدي", channel: "Physics Society", subjects: ["physics"], avatar: 3, bio: "شرح ومراجعات الفيزياء مع حل مسائل متنوعة." },
  { id: "hossam-khalil", name: "أ. حسام خليل", channel: "HKh Physics", subjects: ["physics"], avatar: 4, bio: "شرح الفيزياء وحل المسائل خطوة بخطوة." },
  { id: "marwa-abdelsattar", name: "م. مروة عبد الستار", channel: "Miss Marwa AbdelSattar", subjects: ["physics"], avatar: 5, bio: "شرح مبسّط للفيزياء مع أمثلة وتدريبات." },
  { id: "mohsen-elhussini", name: "أ. محسن الحسيني", channel: "Mohsen Elhussini", subjects: ["physics"], avatar: 1, bio: "شرح ومراجعات في الفيزياء للثانوية العامة." },
  { id: "ahmed-baraka", name: "أ. أحمد بركة", channel: "Ahmed Baraka", subjects: ["physics"], avatar: 4, bio: "فيديوهات توضّح المفاهيم الفيزيائية وتصحح الأفكار الشائعة الخاطئة." },
  // ----- الكيمياء
  { id: "khaled-sakr", name: "أ. خالد صقر", channel: "Khaled Sakr", subjects: ["chemistry"], avatar: 1, bio: "شرح الكيمياء للثانوية العامة مجانًا مع حل تدريبات الاختيار من متعدد.", channelUrl: "https://www.youtube.com/@khaledsakr8181" },
  { id: "mohamed-abdelgawad", name: "أ. محمد عبد الجواد", channel: "محمد عبد الجواد", subjects: ["chemistry"], avatar: 3, bio: "قوائم تشغيل مرتبة على المنهج مع حل شيتات وامتحانات." },
  { id: "abdallah-elgarf", name: "أ. عبد الله الجرف", channel: "الجرف في الكيمياء", subjects: ["chemistry"], avatar: 2, bio: "شرح وتبسيط الكيمياء العضوية وغير العضوية." },
  { id: "mohamed-hamed", name: "أ. محمد حامد", channel: "الكيمياء مع محمد حامد", subjects: ["chemistry"], avatar: 4, bio: "شرح مبسّط للكيمياء للمرحلة الثانوية." },
  { id: "sameh-ibrahim", name: "أ. سامح إبراهيم", channel: "سامح إبراهيم", subjects: ["chemistry"], avatar: 3, bio: "قناة كبيرة لشرح الكيمياء مع قوائم تشغيل منظمة." },
  { id: "abdallah-elhabashy", name: "أ. عبد الله الحبشي", channel: "Chemistry School", subjects: ["chemistry"], avatar: 2, bio: "شرح الكيمياء ومراجعات الأبواب." },
  { id: "ehab-elsaid", name: "أ. إيهاب السعيد", channel: "إيهاب السعيد", subjects: ["chemistry"], avatar: 1, bio: "من أقدم القنوات التعليمية للكيمياء على يوتيوب." },
  // ----- الأحياء
  { id: "ahmed-elgohary", name: "د. أحمد الجوهري", channel: "Ahmed ElGohary", subjects: ["biology"], avatar: 4, bio: "شرح الأحياء للثانوية العامة وكورسات تأسيس مجانية." },
  { id: "mohamed-ayman", name: "د. محمد أيمن", channel: "Mohamed Ayman", subjects: ["biology"], avatar: 3, bio: "شرح الأحياء ومراجعات ليالي الامتحان." },
  { id: "amal-mounir", name: "م. أمل منير", channel: "الأحياء مع أمل منير", subjects: ["biology"], avatar: 6, bio: "شرح مبسّط للأحياء مع التركيز على الرسومات." },
  { id: "mohamed-saleh", name: "أ. محمد صالح", channel: "الموسوعة", subjects: ["biology"], avatar: 2, bio: "شرح الأحياء وحل الأسئلة بأسلوب منظّم." },
  { id: "abdelwahab-hamdy", name: "د. عبد الوهاب حمدي", channel: "Doctor HOopa", subjects: ["biology"], avatar: 1, bio: "شرح الأحياء بطريقة مشوقة." },
  // ----- الرياضيات
  { id: "ahmed-elfawakhry", name: "أ. أحمد الفواخري", channel: "ذاكر لي رياضيات", subjects: MATH, avatar: 3, bio: "شرح الرياضيات البحتة والتطبيقية للثانوية العامة." },
  { id: "lotfy-zahran", name: "م. لطفي زهران", channel: "Mr Lotfy Zahran", subjects: MATH, avatar: 4, bio: "تأسيس التفاضل والتكامل وحل مسائل الكتاب." },
  { id: "ahmed-essam", name: "أ. أحمد عصام", channel: "أحمد عصام", subjects: MATH, avatar: 1, bio: "حلول أسئلة السنين السابقة وشرح المنهج." },
  { id: "saad-abdelmawgood", name: "أ. سعد عبد الموجود", channel: "Mr Saad Abdelmawgood", subjects: MATH, avatar: 2, bio: "شرح الرياضيات بأسلوب مبسّط." },
  { id: "yalla-nafham", name: "يلا نفهم Math", channel: "يلا نفهم Math", subjects: MATH, avatar: 3, bio: "قناة متخصصة في شرح الرياضيات للثانوية." },
  { id: "hossam-shokry", name: "أ. حسام شكري", channel: "حسام شكري", subjects: MATH, avatar: 4, bio: "شرح وحل تمارين الرياضيات." },
  // ----- التاريخ
  { id: "mohamed-saad", name: "أ. محمد سعد", channel: "قناة الباشا", subjects: ["history"], avatar: 2, bio: "شرح التاريخ بالربط والتحليل مع تلخيصات مجانية." },
  { id: "ahmed-adel", name: "أ. أحمد عادل", channel: "كلام مؤرخين", subjects: ["history"], avatar: 3, bio: "شرح تاريخ مصر والعالم بأسلوب قصصي." },
  { id: "ibrahim-elbehairy", name: "أ. إبراهيم بحيري", channel: "إبراهيم بحيري", subjects: ["history"], avatar: 4, bio: "شرح مبسّط لمنهج التاريخ ومراجعات." },
  { id: "ibrahim-ramadan", name: "أ. إبراهيم رمضان", channel: "أنوبيس التاريخ", subjects: ["history"], avatar: 1, bio: "شرح تاريخ الثانوية العامة والبكالوريا." },
  // ----- الجغرافيا
  { id: "islam-elsaidy", name: "أ. إسلام الصعيدي", channel: "إسلام الصعيدي", subjects: ["geography"], avatar: 2, bio: "شرح الجغرافيا السياسية وتدريبات الخرائط." },
  { id: "hassan-kamal", name: "م. حسن كمال", channel: "حسن كمال", subjects: ["geography"], avatar: 3, bio: "ورش حل ومحاضرات تأسيسية للجغرافيا." },
  { id: "ali-saleh", name: "أ. علي صالح", channel: "مستر علي صالح", subjects: ["geography"], avatar: 4, bio: "شرح الجغرافيا ومراجعات الوحدات." },
  // ----- علم النفس
  { id: "ahmed-elhefnawy", name: "أ. أحمد الحفناوي", channel: "أحمد الحفناوي", subjects: ["psychology"], avatar: 1, bio: "شرح علم النفس والاجتماع والفلسفة والمنطق." },
  { id: "nader-george", name: "أ. نادر جورج", channel: "نادر جورج", subjects: ["psychology"], avatar: 3, bio: "شرح مواد علم النفس والفلسفة." },
  // ----- البرمجة
  { id: "mindsoft", name: "م. مصطفى محمد", channel: "مايندسوفت أكاديمي", subjects: ["programming"], avatar: 2, bio: "شرح دروس البرمجة والذكاء الاصطناعي للثانية بكالوريا — الفصل الأول مجاني على الموقع.", channelUrl: "https://mindsoftacademy.com/lessons" },
  // ----- لغة ثانية
  { id: "frenchawy", name: "قناة فرنشاوي", channel: "Frenchawy", subjects: ["lang2"], avatar: 5, bio: "شرح اللغة الفرنسية للثانوية (أولى وثانية)." },
  { id: "mostafa-elsakka", name: "أ. مصطفى السقا", channel: "مصطفى السقا", subjects: ["lang2"], avatar: 4, bio: "شرح اللغة الفرنسية ومراجعات الامتحان." },
  { id: "hossameldin-mostafa", name: "أ. حسام الدين مصطفى", channel: "Herr Hossam", subjects: ["lang2"], avatar: 1, bio: "شرح اللغة الألمانية للثانوية." },
];

export function teachersFor(key: SubjectKey): Teacher[] {
  return TEACHERS.filter((t) => t.subjects.includes(key));
}

export function getTeacher(id: string) {
  return TEACHERS.find((t) => t.id === id);
}

const GRADE_Q: Record<GradeId, string> = {
  bac2: "تانية ثانوي بكالوريا",
  sec3: "تالتة ثانوي",
};

export function lectureLink(t: Teacher, lessonTitle: string, grade: GradeId) {
  return yt(`${t.name.replace(/^(أ\.|د\.|م\.)\s*/, "")} ${lessonTitle} ${GRADE_Q[grade]}`);
}

// مصادر مجانية إضافية
export type FreeSource = { name: string; url: string; desc: string; subjects: SubjectKey[] | "all" };
export const FREE_SOURCES: FreeSource[] = [
  { name: "قناة مدرستنا (الوزارة)", url: "https://www.youtube.com/@madrasetnatv", desc: "دروس رسمية مجانية لكل المواد.", subjects: "all" },
  { name: "بنك المعرفة المصري — Study", url: "https://study.ekb.eg", desc: "منصة تعليمية مجانية للطلاب المصريين.", subjects: "all" },
  { name: "المكتبة الإلكترونية لوزارة التربية والتعليم", url: "https://ellibrary.moe.gov.eg/", desc: "كل كتب الوزارة PDF مجانًا.", subjects: "all" },
  { name: "نت‑علم: شرح التاريخ للبكالوريا", url: "https://net-alem.com/subject/49", desc: "شرح فيديو مجاني لمنهج التاريخ للصف الثاني بكالوريا (بعد إنشاء حساب).", subjects: ["history"] },
  { name: "مايندسوفت: دروس البرمجة والذكاء الاصطناعي", url: "https://mindsoftacademy.com/lessons", desc: "ملخصات وأسئلة وفيديوهات للفصل الأول مجانًا.", subjects: ["programming"] },
];

// ===== الكتب الخارجية =====
export type Publisher = { id: string; name: string; desc: string; subjects: SubjectKey[] | "all"; };

export const PUBLISHERS: Publisher[] = [
  { id: "emtehan", name: "الامتحان", desc: "شرح مختصر وتدريبات ونماذج امتحانات — الأشهر في العلوم والرياضيات.", subjects: ["physics", "chemistry", "biology", "math", "applied", "english", "arabic", "history", "geography", "statistics"] },
  { id: "adwaa", name: "الأضواء", desc: "شرح تفصيلي مع أمثلة وتدريبات متدرجة، وقوي في اللغة العربية والتاريخ والجغرافيا.", subjects: ["arabic", "english", "history", "geography", "statistics", "psychology", "physics", "chemistry", "biology", "math"] },
  { id: "moaser", name: "المعاصر", desc: "تدريبات متنوعة بتصنيف بلوم وأسئلة من امتحانات سابقة.", subjects: ["math", "applied", "physics", "chemistry", "biology", "arabic", "english", "history", "geography", "statistics", "programming"] },
  { id: "borhan", name: "البرهان", desc: "شرح وتدريبات وملخصات متوافقة مع كتاب الوزارة.", subjects: ["arabic", "english", "history", "math", "physics", "chemistry", "psychology"] },
  { id: "selah", name: "سلاح التلميذ", desc: "شرح مبسّط وتدريبات سريعة للمراجعة.", subjects: ["arabic", "english", "history", "geography", "psychology", "lang2", "statistics", "accounting", "business"] },
  { id: "wesam", name: "الوسام", desc: "ملخصات وبنوك أسئلة للمراجعة النهائية.", subjects: ["physics", "chemistry", "biology", "math", "applied", "arabic", "english", "accounting", "business", "programming"] },
];

export const GRADE_SEARCH: Record<GradeId, string> = {
  bac2: "تانية ثانوي بكالوريا 2027",
  sec3: "تالتة ثانوي 2027",
};

export function publisherLinks(subjectName: string, grade: GradeId) {
  return PUBLISHERS.map((p) => ({
    publisher: p,
    url: `https://www.google.com/search?q=${encodeURIComponent(`كتاب ${p.name} ${subjectName} ${GRADE_SEARCH[grade]}`)}`,
  }));
}

export function publishersFor(key: SubjectKey) {
  return PUBLISHERS.filter((p) => p.subjects === "all" || p.subjects.includes(key));
}
