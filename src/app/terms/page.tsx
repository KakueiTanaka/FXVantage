import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "利用規約",
  description: "FX Vantageの利用規約です。",
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="mb-8">
        <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">TERMS</div>
        <h1 className="text-3xl font-black tracking-tight text-[#121A2A] sm:text-4xl">利用規約</h1>
        <p className="mt-3 text-sm leading-7 text-[#6B7285]">FX Vantage の利用条件です。</p>
      </div>
      <div className="space-y-4">
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">1. サービス内容</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">本サービスは、FXに関する見通しを共有・記録し、集計結果や実績を表示するコミュニティサービスです。</p>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">2. 投資助言ではありません</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">本サービスは投資助言・勧誘・売買推奨を目的とするものではありません。表示される予想・集計・レーティングは参考情報であり、将来の結果を保証しません。最終的な投資判断はご自身の責任で行ってください。</p>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">3. 禁止事項</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・不正アクセス、Bot等による大量登録・投稿</li>
            <li>・複数アカウントの不正利用</li>
            <li>・他者へのなりすまし、迷惑行為</li>
            <li>・法令または公序良俗に反する行為</li>
          </ul>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">4. アカウント・データ</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">運営は、不正利用や障害対応のために、アカウント停止・投稿無効化・ラウンド無効化等の措置を行う場合があります。</p>
        </section>
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">5. 免責</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">運営は、サービスの正確性・完全性・有用性・継続性を保証しません。外部データ源の障害等により結果確定が遅延・変更される場合があります。</p>
        </section>
      </div>
    </main>
  );
}
