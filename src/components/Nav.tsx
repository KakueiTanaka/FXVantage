import Link from "next/link";
import { getCurrentUser } from "@/lib/auth";
import { UserMenu } from "@/components/UserMenu";

export async function Nav() {
  const user = await getCurrentUser();
  return (
    <header className="sticky top-0 z-40 border-b border-black/5 bg-[#F6F7F9]/88 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-5 sm:px-8">
        <Link href="/" className="flex items-center gap-3 no-underline">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-[#7CFF9B] to-[#37C96A] font-display text-lg font-extrabold text-[#082412] shadow-[0_8px_20px_rgba(124,255,155,.25)]">
            F
          </div>
          <div className="font-display text-[22px] font-extrabold tracking-tight text-[#13233D]">
            FX <span className="text-[#2FAF5F]">Arena</span>
          </div>
        </Link>

        <nav className="hidden items-center gap-7 text-sm font-semibold text-[#5E6D80] md:flex">
          <Link href="/#round" className="hover:text-[#121826]">ラウンド</Link>
          <Link href="/rankings" className="hover:text-[#121826]">ランキング</Link>
        </nav>

        <div className="flex items-center gap-3">
          {user ? (
            <UserMenu name={user.name} rating={user.rating} />
          ) : (
            <Link
              href="/login"
              className="rounded-xl bg-[#121A2A] px-4 py-2.5 text-sm font-bold text-white hover:bg-[#1C2940]"
            >
              ログイン / 参加する
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
