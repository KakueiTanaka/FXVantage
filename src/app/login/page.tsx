import type { Metadata } from "next";
import { emailLoginAction, loginAction, oauthLoginAction } from "./actions";

export const metadata: Metadata = {
  title: "ログイン",
  description: "FX VantageにログインしてFX予想に参加できます。",
  alternates: { canonical: "/login" },
  robots: { index: false, follow: true },
};

type Props = { searchParams: Promise<{ next?: string; sent?: string; email?: string; error?: string }> };

function ProviderIcon({ id }: { id: "google" | "twitter" | "github" }) {
  if (id === "google") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
        <path fill="#4285F4" d="M21.805 10.023h-9.79v3.955h5.627c-.243 1.36-.977 2.512-2.083 3.287v2.73h3.37c1.972-1.815 3.11-4.492 3.11-7.668 0-.74-.067-1.452-.19-2.137l-.044-.167Z"/>
        <path fill="#34A853" d="M12.015 22c2.82 0 5.186-.935 6.915-2.532l-3.37-2.73c-.935.626-2.13.995-3.545.995-2.726 0-5.033-1.84-5.858-4.314H2.677v2.818A9.996 9.996 0 0 0 12.015 22Z"/>
        <path fill="#FBBC05" d="M6.157 13.419A6.01 6.01 0 0 1 5.844 11.5c0-.666.114-1.311.313-1.919V6.763H2.677A9.996 9.996 0 0 0 1.515 11.5c0 1.614.386 3.142 1.162 4.737l3.48-2.818Z"/>
        <path fill="#EA4335" d="M12.015 5.468c1.534 0 2.91.527 3.994 1.562l2.996-2.996C17.197 2.314 14.831 1.5 12.015 1.5A9.996 9.996 0 0 0 2.677 6.763l3.48 2.818c.825-2.474 3.132-4.113 5.858-4.113Z"/>
      </svg>
    );
  }
  if (id === "github") {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2C6.477 2 2 6.59 2 12.253c0 4.515 2.865 8.342 6.839 9.693.5.095.682-.221.682-.492 0-.242-.009-.885-.014-1.737-2.782.62-3.369-1.37-3.369-1.37-.455-1.185-1.11-1.5-1.11-1.5-.908-.637.069-.624.069-.624 1.003.072 1.531 1.056 1.531 1.056.892 1.566 2.341 1.114 2.91.852.091-.662.35-1.114.636-1.37-2.22-.259-4.555-1.139-4.555-5.07 0-1.12.39-2.036 1.029-2.754-.103-.26-.446-1.303.098-2.716 0 0 .84-.275 2.75 1.052A9.35 9.35 0 0 1 12 7.96c.85.004 1.705.118 2.504.346 1.909-1.327 2.748-1.052 2.748-1.052.546 1.413.202 2.456.1 2.716.64.718 1.028 1.634 1.028 2.754 0 3.941-2.339 4.808-4.566 5.062.359.318.679.944.679 1.902 0 1.373-.013 2.48-.013 2.817 0 .273.18.591.688.491C19.138 20.592 22 16.766 22 12.253 22 6.59 17.523 2 12 2Z"/>
      </svg>
    );
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
    </svg>
  );
}

const snsProviders = [
  { name: "Google", id: "google" as const },
  { name: "X", id: "twitter" as const },
  { name: "GitHub", id: "github" as const },
];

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
                    className="flex h-12 w-full items-center justify-center gap-3 rounded-xl border border-[#D5DCE7] bg-white px-5 text-sm font-bold text-[#344054] hover:bg-[#F8FAFC] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ProviderIcon id={p.id} />
                    <span>{p.name} で続ける</span>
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
