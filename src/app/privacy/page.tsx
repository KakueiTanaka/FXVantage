import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "プライバシーポリシー",
  description: "FX Vantageのプライバシーポリシーです。",
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="mb-8">
        <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">PRIVACY</div>
        <h1 className="text-3xl font-black tracking-tight text-[#121A2A] sm:text-4xl">プライバシーポリシー</h1>
        <p className="mt-3 text-sm leading-7 text-[#6B7285]">FX Vantage における個人情報等の取り扱いです。</p>
      </div>
      <div className="space-y-4">
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">1. 取得する情報</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・アカウント情報（メールアドレス、認証に必要な識別子、表示名）</li>
            <li>・サービス利用情報（予想内容、投稿時刻、レーティング等）</li>
            <li>・技術情報（アクセスログ、IPアドレス、ブラウザ情報等）※不正対策・運用のため</li>
          </ul>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">2. 利用目的</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・ログイン・本人確認・アカウント管理</li>
            <li>・予想の記録、集計、ランキング表示</li>
            <li>・不正利用防止、障害対応、サービス改善</li>
          </ul>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">3. 公開される情報</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">表示名、予想内容、レーティング等はサービス上で他の参加者に表示される場合があります。メールアドレス等の非公開情報は公開しません。</p>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">4. 外部サービス</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">本サービスは、認証・DB・ホスティング等のために外部サービス（Supabase、Vercel等）を利用します。これらの事業者における情報取扱いは各サービスのポリシーもご確認ください。</p>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">5. お問い合わせ・削除</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">アカウント削除やデータに関する問い合わせは、運営の連絡先（公開後に設定）までご連絡ください。</p>
        </section>
      </div>
    </main>
  );
}
