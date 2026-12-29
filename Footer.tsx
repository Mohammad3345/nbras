import Link from "next/link";
import { Logo } from "./Navbar";

export function Footer() {
  return (
    <footer className="mt-20 bg-[#0b1033] text-indigo-100">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo light />
          <p className="mt-3 max-w-md text-sm leading-7 text-indigo-200">
            نبراس منصة تعليمية مجانية لطلاب الصف الثاني الثانوي (البكالوريا المصرية) والصف الثالث الثانوي (الثانوية العامة)،
            مبنية على كتب وزارة التربية والتعليم والتعليم الفني.
          </p>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">المنصة</h3>
          <ul className="space-y-2 text-sm">
            <li><Link href="/grades/bac2" className="hover:text-amber-300">تانية بكالوريا</Link></li>
            <li><Link href="/grades/sec3" className="hover:text-amber-300">تالتة ثانوي</Link></li>
            <li><Link href="/lectures" className="hover:text-amber-300">المحاضرات المجانية</Link></li>
            <li><Link href="/assistant" className="hover:text-amber-300">المساعد الذكي</Link></li>
          </ul>
        </div>
        <div>
          <h3 className="mb-3 font-bold text-white">مصادر رسمية</h3>
          <ul className="space-y-2 text-sm">
            <li><a href="https://ellibrary.moe.gov.eg/" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">المكتبة الإلكترونية للوزارة ↗</a></li>
            <li><a href="https://www.youtube.com/@madrasetnatv" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">قناة مدرستنا ↗</a></li>
            <li><a href="https://study.ekb.eg" target="_blank" rel="noopener noreferrer" className="hover:text-amber-300">بنك المعرفة المصري ↗</a></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 px-4 py-4 text-center text-xs text-indigo-300">
        نبراس منصة مستقلة وغير تابعة لوزارة التربية والتعليم. المرجع الأول دائمًا هو كتاب الوزارة. أسماء المدرسين وقنواتهم تخص أصحابها،
        والوجوه المعروضة رسومات رمزية وليست صورًا شخصية.
      </div>
    </footer>
  );
}
