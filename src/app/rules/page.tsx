import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ルール",
  description: "FX Vantageの予想ルール、判定方法、レーティング、禁止事項を確認できます。",
  alternates: { canonical: "/rules" },
};

export default function RulesPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-10 sm:px-8">
      <div className="mb-8">
        <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">RULES</div>
        <h1 className="text-3xl font-black tracking-tight text-[#121A2A] sm:text-4xl">ルール</h1>
        <p className="mt-3 text-sm leading-7 text-[#6B7285]">
          FX Vantage の基本ルールです。参加前にご確認ください。
        </p>
      </div>

      <div className="space-y-4">
        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">1. 予想対象</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・対象はFX通貨ペアです（週次ラウンド）。</li>
            <li>・予想するのは「今週の最終営業日参照レート」から「2週間後の最終営業日参照レート」までの騰落率（%）です。</li>
            <li>・判定に使うレートは ECB参照レート（Frankfurter経由）を基準とし、EUR基準レートから算出したクロスレートを含みます（取引所の売買終値ではありません）。</li>
            <li>・各ラウンドには期間（例: 4/6〜4/12）と基準日/判定日が表示されます。</li>
          </ul>
        </section>

        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">2. 提出ルール</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・予想の提出・集計参加にはログインが必要です。</li>
            <li>・1つのラウンド（1通貨ペア）につき、予想は1回提出できます。</li>
            <li>・<span className="font-bold text-[#243247]">提出後の修正はできません。</span></li>
            <li>・締切後は提出できません。</li>
          </ul>
        </section>

        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">3. 公開・閲覧</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・同じラウンドで自分の予想を提出すると、他の参加者の予想と集計を見ることができます。</li>
            <li>・未提出の状態では、他の参加者の予想詳細は表示されません。</li>
            <li>・集計には単純平均のほか、実績に基づく加重集計などが表示されます。</li>
          </ul>
        </section>

        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">4. スコア・レーティング</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・結果確定後、予想と実績の差（誤差）に基づいてスコアが算出されます。</li>
            <li>・レーティングは予想実績に応じて更新されます。</li>
            <li>・参加回数が少ないうちは、集計への影響が抑えられる場合があります。</li>
          </ul>
        </section>

        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">5. 禁止事項・注意</h2>
          <ul className="mt-3 space-y-2 text-sm leading-7 text-[#556274]">
            <li>・複数アカウントの不正利用、Botによる大量登録・投稿は禁止します。</li>
            <li>・不正が確認された場合、アカウント停止や集計対象外などの対応を行うことがあります。</li>
            <li>・運営上の理由により、ラウンドを無効（void）とする場合があります（価格データ異常など）。</li>
          </ul>
        </section>

        <section className="panel p-6">
          <h2 className="text-base font-extrabold text-[#182235]">6. 免責</h2>
          <p className="mt-3 text-sm leading-7 text-[#556274]">
            本サービスは為替の見通しを共有・記録するものであり、投資助言・勧誘を目的とするものではありません。
            最終的な投資判断はご自身で行ってください。
          </p>
        </section>
      </div>
    </main>
  );
}
