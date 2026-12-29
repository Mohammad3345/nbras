/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";

export function Logo({ light = false }: { light?: boolean }) {
  return (
    <span className="flex items-center gap-2">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-500 text-xl shadow-md shadow-amber-500/30">
        🪔
      </span>
      <span className={`text-2xl font-black tracking-tight ${light ? "text-white" : "text-indigo-950"}`}>نبراس</span>
    </span>
  );
}

const links = [
  { href: "/grades/bac2", label: "تانية بكالوريا" },
  { href: "/grades/sec3", label: "تالتة ثانوي" },
  { href: "/lectures", label: "المحاضرات المجانية" },
  { href: "/teachers", label: "المدرسون" },
  { href: "/books", label: "الكتب" },
  { href: "/assistant", label: "المساعد الذكي ✨" },
];

export async function Navbar() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-indigo-100/70 bg-white/85 backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" aria-label="نبراس — الصفحة الرئيسية">
          <Logo />
        </Link>
        <nav className="mr-4 hidden items-center gap-1 lg:flex">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="rounded-lg px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-800"
            >
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="mr-auto flex items-center gap-2">
          {user ? (
            <Link href="/account" className="flex items-center gap-2 rounded-full border border-indigo-100 bg-white py-1 pl-3 pr-1 text-sm font-semibold hover:bg-indigo-50">
              {user.picture ? (
                <img src={user.picture} alt="" referrerPolicy="no-referrer" className="h-8 w-8 rounded-full" />
              ) : (
                <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-600 text-white">{user.name.slice(0, 1)}</span>
              )}
              <span className="hidden max-w-[8rem] truncate sm:inline">{user.name}</span>
            </Link>
          ) : (
            <Link href="/login" className="rounded-full bg-indigo-700 px-4 py-2 text-sm font-bold text-white shadow hover:bg-indigo-800">
              تسجيل الدخول
            </Link>
          )}
          <details className="relative lg:hidden">
            <summary className="grid h-10 w-10 cursor-pointer place-items-center rounded-lg border border-indigo-100 bg-white text-xl" aria-label="القائمة">
              ☰
            </summary>
            <div className="absolute left-0 mt-2 w-60 rounded-xl border border-indigo-100 bg-white p-2 shadow-xl">
              {links.map((l) => (
                <Link key={l.href} href={l.href} className="block rounded-lg px-3 py-2 text-sm font-semibold hover:bg-indigo-50">
                  {l.label}
                </Link>
              ))}
            </div>
          </details>
        </div>
      </div>
    </header>
  );
}
