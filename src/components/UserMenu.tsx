"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { logoutAction } from "@/app/login/actions";

export function UserMenu({ name, rating }: { name: string; rating: number }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onDown(e: MouseEvent) {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-3 rounded-full p-1 pr-2 hover:bg-black/[0.03]"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="ユーザーメニューを開く"
      >
        <div className="hidden sm:block text-right">
          <div className="text-sm font-bold text-[#243247]">{name}</div>
          <div className="font-display text-xs font-bold text-[#1E8A52]">Rating {rating}</div>
        </div>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-[#F2EBDD] text-xs font-extrabold text-[#8A5A00] ring-1 ring-[#E8DCC6]">
          {name.slice(0, 2).toUpperCase()}
        </div>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-[calc(100%+10px)] z-50 w-56 overflow-hidden rounded-2xl border border-[#E7E9EE] bg-white p-2 shadow-[0_12px_32px_rgba(16,24,40,.12)]"
        >
          <div className="px-3 py-3 border-b border-[#EDF0F4] mb-1">
            <div className="text-sm font-bold text-[#182235]">{name}</div>
            <div className="mt-1 font-display text-xs font-bold text-[#1E8A52]">Rating {rating}</div>
          </div>

          <Link
            href="/me"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#344054] hover:bg-[#F7F9FB]"
          >
            <span className="text-[#7A8699]">👤</span>
            マイページ
          </Link>

          <Link
            href="/rankings"
            role="menuitem"
            onClick={() => setOpen(false)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold text-[#344054] hover:bg-[#F7F9FB]"
          >
            <span className="text-[#7A8699]">🏆</span>
            ランキング
          </Link>

          <div className="my-1 h-px bg-[#EDF0F4]" />

          <form action={logoutAction}>
            <button
              type="submit"
              role="menuitem"
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-sm font-semibold text-[#D75C5C] hover:bg-[#FFF7F7]"
            >
              <span>↪</span>
              ログアウト
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
