import type { Metadata } from "next";
import { emailLoginAction, loginAction, oauthLoginAction } from "./actions";

export const metadata: Metadata = {
  title: "ログイン",
  description: "FX VantageにログインしてFX予想に参加できます。",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ next?: string; sent?: string; email?: string; error?: string }> };

const snsProviders = [
  { name: "Google", id: "google" },
  { name: "X (Twitter)", id: "twitter" },
  { name: "GitHub", id: "github" },
] as const;

export default async function LoginPage({ searchParams }: Props) {
  const { next, sent, email, error } = await searchParams;
  const supabaseConfigured = !!process.env.NEXT_PUBLIC_SUPABASE_URL && !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  return (
    <main className="mx-auto max-w-7xl px-5 py-12 sm:px-8">
      <div className="mx-auto max-w-lg">
        <div className="mb-6">
          <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">JOIN FX VANTAGE</div>
          <h1 className="text-3xl font-black tracking-tight text-[#121A2A]">ログイン</h1>
          <p className="mt-3 text-sm leading-7 text-[#6B7285]">
            予想の提出にはログインが必要です。
          </p>
        </div>

        <div className="panel p-6 sm:p-7 space-y-6">
          {sent && (
            <div className="rounded-xl border border-[#D7EBDD] bg-[#F3FAF6] px-4 py-3 text-sm text-[#1E7A4C]">
              ログインリンクを {email ? <span className="font-bold">{email}</span> : "メール"} に送信しました。メール内のリンクを開いてください。
            </div>
          )}
          {error && (
            <div className="rounded-xl border border-[#F2DADA] bg-[#FFF7F7] px-4 py-3 text-sm text-[#C04B4B]">
              ログインエラー: {error}
            </div>
          )}

          {/* Email */}
          <div>
            <h2 className="text-sm font-extrabold text-[#182235]">メールアドレスで続ける</h2>
            <p className="mt-1 text-xs text-[#7A8699]">ログインリンクをメールで送信します。</p>
            <form action={emailLoginAction} className="mt-4 space-y-3">
              <input type="hidden" name="next" value={next || "/"} />
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                required={supabaseConfigured}
                disabled={!supabaseConfigured}
                className="h-12 w-full rounded-xl border border-[#D5DCE7] bg-white px-4 text-sm text-[#121A2A] outline-none disabled:bg-[#F7F8FA] disabled:text-[#98A2B3]"
              />
              <button
                type="submit"
                disabled={!supabaseConfigured}
                className="h-12 w-full rounded-xl bg-[#121A2A] px-5 text-sm font-extrabold text-white disabled:cursor-not-allowed disabled:opacity-50"
              >
                メールでログインリンクを受け取る
              </button>
              {!supabaseConfigured && (
                <p className="text-[11px] leading-5 text-[#9A6A2A] bg-[#FFF8EE] border border-[#F3E2C2] rounded-lg px-3 py-2">
                  Supabase未設定のためメール認証はまだ有効ではありません（環境変数を設定すると有効化されます）。
                </p>
              )}
            </form>
          </div>

          <div className="flex items-center gap-3">
            <div className="h-px flex-1 bg-[#E7E9EE]" />
            <span className="text-xs font-semibold text-[#98A2B3]">または</span>
            <div className="h-px flex-1 bg-[#E7E9EE]" />
          </div>

          {/* SNS */}
          <div>
            <h2 className="text-sm font-extrabold text-[#182235]">SNSアカウントで続ける</h2>
            <div className="mt-4 grid gap-3">
              {snsProviders.map((p) => (
                <form key={p.id} action={oauthLoginAction}>
                  <input type="hidden" name="provider" value={p.id} />
                  <input type="hidden" name="next" value={next || "/"} />
                  <button
                    type="submit"
                    disabled={!supabaseConfigured}
                    className="h-12 w-full rounded-xl border border-[#D5DCE7] bg-white px-5 text-sm font-bold text-[#344054] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {p.name} で続ける
                  </button>
                </form>
              ))}
            </div>
            {!supabaseConfigured && (
              <p className="mt-3 text-[11px] leading-5 text-[#7A8699]">
                ※ SNSログインはSupabase設定とプロバイダ設定後に利用できます。
              </p>
            )}
          </div>

          {!supabaseConfigured && (
            <>
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-[#E7E9EE]" />
                <span className="text-xs font-semibold text-[#98A2B3]">開発用</span>
                <div className="h-px flex-1 bg-[#E7E9EE]" />
              </div>

              <div>
                <h2 className="text-sm font-extrabold text-[#182235]">デモログイン（開発用）</h2>
                <p className="mt-1 text-xs text-[#7A8699]">Supabase未設定時のみ利用可能。表示名だけで参加できます。</p>
                <form action={loginAction} className="mt-4 space-y-3">
                  <input type="hidden" name="next" value={next || "/"} />
                  <input
                    id="name"
                    name="name"
                    required
                    minLength={2}
                    maxLength={20}
                    placeholder="表示名（例: takumi）"
                    className="h-12 w-full rounded-xl border border-[#D5DCE7] bg-white px-4 text-sm font-semibold text-[#121A2A] outline-none focus:border-[#8AA8F8] focus:ring-4 focus:ring-[rgba(91,140,255,.1)]"
                  />
                  <button type="submit" className="h-12 w-full rounded-xl border border-[#D5DCE7] bg-[#F8FAFC] px-5 text-sm font-bold text-[#344054] hover:bg-[#F1F5F9]">
                    デモで参加する
                  </button>
                </form>
              </div>
            </>
          )}
        </div>

        <div className="mt-5 rounded-2xl bg-[#F7F9FB] p-4 text-xs leading-6 text-[#6B7285] ring-1 ring-[#EAEDEF]">
          <span className="font-bold text-[#344054]">Bot/多重登録対策:</span> 本番ではメール/SNSログインを使用します。電話番号（SMS）認証は必要になった段階で追加可能です。
        </div>
      </div>
    </main>
  );
}
