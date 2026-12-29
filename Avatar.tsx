/* eslint-disable @next/next/no-img-element */
import type { Teacher } from "@/data/teachers";

export function Avatar({ teacher, size = 56 }: { teacher: Teacher; size?: number }) {
  if (teacher.official) {
    return (
      <div
        style={{ width: size, height: size }}
        className="grid shrink-0 place-items-center rounded-full bg-gradient-to-br from-indigo-600 to-amber-400 text-white ring-2 ring-white"
        aria-hidden
      >
        <span style={{ fontSize: size * 0.5 }}>🏫</span>
      </div>
    );
  }
  return (
    <img
      src={`/teachers/t${teacher.avatar}.png`}
      alt={`وجه رمزي للمدرس ${teacher.name}`}
      width={size}
      height={size}
      loading="lazy"
      style={{ width: size, height: size }}
      className="shrink-0 rounded-full bg-indigo-50 object-cover ring-2 ring-white shadow"
    />
  );
}
