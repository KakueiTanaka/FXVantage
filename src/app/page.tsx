import Link from "next/link";
import { getOpenRound, getRoundSummary, getPrediction, listSupportedPairs, listUsers, getRound } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { formatPct } from "@/lib/logic";

export default async function Home() {
  const round = getOpenRound();
  const user = await getCurrentUser();
  const summary = round ? getRoundSummary(round.id) : null;
  const myPrediction = round && user ? getPrediction(round.id, user.id) : null;
  const topUsers = listUsers().slice(0, 3);
  const pairs = listSupportedPairs();

  return (
    <main>
      {/* Hero */}
      <section className="hero-bg relative overflow-hidden text-white">
        <div className="grid-bg pointer-events-none absolute inset-0" />
        <div className="relative mx-auto grid max-w-7xl gap-8 px-5 py-14 sm:px-8 lg:grid-cols-[1.05fr_.95fr] lg:items-end lg:py-20">
          <div>
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-4 py-2 text-xs font-bold text-[#C8D6E8] backdrop-blur">
              <span className="h-2 w-2 rounded-full bg-[#7CFF9B] shadow-[0_0_0_5px_rgba(124,255,155,.12)]" />
              みんなの相場観が集まる場所
            </div>
            <h1 className="text-[42px] font-black leading-[1.15] tracking-[-0.03em] sm:text-[56px] lg:text-[64px]">
              <span className="block">その相場観、</span>
              <span className="block text-[#7CFF9B]">本当に当たってる？</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[15px] leading-[1.95] text-[#AEBBCD] sm:text-[17px]">
              一歩踏み出すと、みんなの見通しと自分の現在地が見えてくる。
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link
                href={round ? `/rounds/${round.id}` : "/rounds"}
                className="inline-flex items-center justify-center gap-2 rounded-[14px] bg-[#7CFF9B] px-7 py-4 text-[15px] font-extrabold text-[#082412] shadow-[0_10px_28px_rgba(124,255,155,.22)] hover:bg-[#6BF08D]"
              >
                今週の予想を入力する
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
              </Link>
              <Link
                href={round ? `/rounds/${round.id}#predictions` : "/rankings"}
                className="inline-flex items-center justify-center rounded-[14px] border border-white/16 bg-white/5 px-7 py-4 text-[15px] font-bold text-[#EAF0F7] hover:bg-white/10"
              >
                みんなの予想を見る
              </Link>
            </div>
            <div className="mt-7 flex flex-wrap items-center gap-4 text-sm text-[#8E9CAF]">
              <div className="flex items-center">
                <span className="grid h-8 w-8 place-items-center rounded-full border-2 border-[#111A2C] bg-[#F2C86A] text-[10px] font-extrabold text-[#5A3D00]">A</span>
                <span className="-ml-2 grid h-8 w-8 place-items-center rounded-full border-2 border-[#111A2C] bg-[#7FA7FF] text-[10px] font-extrabold text-[#102A5C]">M</span>
                <span className="-ml-2 grid h-8 w-8 place-items-center rounded-full border-2 border-[#111A2C] bg-[#7CE0A4] text-[10px] font-extrabold text-[#0C4025]">K</span>
              </div>
              <p><span className="font-bold text-[#EAF0F7]">{summary?.count ?? 0}人</span>が今週のUSD/JPYを予想中</p>
            </div>
          </div>

          {/* Preview card */}
          <div className="glass rounded-[24px] p-5 sm:p-6 shadow-[0_24px_70px_rgba(0,0,0,.28)]">
            <div className="mb-5 flex flex-wrap items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="flex">
                  <div className="grid h-10 w-10 place-items-center rounded-full border-2 border-[#18243A] bg-[#22314C] text-lg">🇺🇸</div>
                  <div className="-ml-2 grid h-10 w-10 place-items-center rounded-full border-2 border-[#18243A] bg-[#22314C] text-lg">🇯🇵</div>
                </div>
                <div>
                  <div className="font-display text-[28px] font-extrabold tracking-tight">USD / JPY</div>
                  <div className="mt-1 text-xs text-[#93A3B8]">翌営業日終値 → 2週間後</div>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(242,200,106,0.22)] bg-[rgba(242,200,106,0.12)] px-3 py-2 text-xs font-bold text-[#F2D48A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F2C86A]" />
                受付中
              </div>
            </div>

            <div className="rounded-[18px] border border-white/8 bg-white/4 p-5">
              <div className="mb-3 text-xs font-bold text-[#93A3B8]">レーティング加重コンセンサス</div>
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div className="font-display text-[52px] font-extrabold leading-none tracking-[-0.04em] text-[#7CFF9B]">
                  {formatPct(summary?.weightedAvg ?? null)}
                </div>
                <div className="text-left sm:text-right">
                  <div className="mb-1 text-xs text-[#93A3B8]">あなたの予想</div>
                  {myPrediction ? (
                    <div className="inline-flex items-center gap-2 rounded-lg bg-[rgba(124,255,155,0.1)] px-3 py-2 text-xs font-bold text-[#8CFFAA]">
                      {formatPct(myPrediction.predictedRatePct)} 提出済み
                    </div>
                  ) : (
                    <Link href={round ? `/rounds/${round.id}` : "/login"} className="inline-flex items-center gap-2 rounded-lg bg-white/10 px-3 py-2 text-xs font-bold text-white hover:bg-white/15">
                      予想を入力する
                    </Link>
                  )}
                </div>
              </div>

              {/* Spectrum */}
              <div className="mt-6">
                <div className="mb-2 flex justify-between text-[11px] font-semibold text-[#8FA0B5]">
                  <span>弱気 -2.0%</span><span>0</span><span>強気 +2.0%</span>
                </div>
                <div className="relative h-2.5 rounded-full bg-gradient-to-r from-[#FF7A7A] via-[#6B7285] to-[#7CFF9B]">
                  {summary?.weightedAvg != null && (
                    <span className="absolute top-1/2 h-3.5 w-3.5 -translate-y-1/2 rounded-full border-[3px] border-[#121B2E] bg-white shadow" style={{ left: `${Math.min(95, Math.max(5, ((summary.weightedAvg + 2) / 4) * 100))}%` }} />
                  )}
                  {myPrediction && (
                    <span className="absolute top-1/2 h-[18px] w-[18px] -translate-y-1/2 rounded-full border-[3px] border-[#121B2E] bg-[#7CFF9B] shadow" style={{ left: `${Math.min(95, Math.max(5, ((myPrediction.predictedRatePct + 2) / 4) * 100))}%` }} />
                  )}
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-[11px] text-[#AAB6C8]">
                  <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-white" />加重平均 {formatPct(summary?.weightedAvg ?? null)}</span>
                  {myPrediction && <span className="inline-flex items-center gap-2"><span className="h-2 w-2 rounded-full bg-[#7CFF9B]" />あなた {formatPct(myPrediction.predictedRatePct)}</span>}
                </div>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <div className="rounded-[14px] border border-white/7 bg-white/4 p-4">
                <div className="mb-2 text-[11px] font-bold text-[#93A3B8]">単純平均</div>
                <div className="font-display text-2xl font-extrabold text-[#F3F6FA]">{formatPct(summary?.simpleAvg ?? null)}</div>
              </div>
              <div className="rounded-[14px] border border-white/7 bg-white/4 p-4">
                <div className="mb-2 text-[11px] font-bold text-[#93A3B8]">上位20%平均</div>
                <div className="font-display text-2xl font-extrabold text-[#F3F6FA]">{formatPct(summary?.top20Avg ?? null)}</div>
              </div>
              <div className="rounded-[14px] border border-white/7 bg-white/4 p-4">
                <div className="mb-2 text-[11px] font-bold text-[#93A3B8]">参加者</div>
                <div className="font-display text-2xl font-extrabold text-[#F3F6FA]">{summary?.count ?? 0}</div>
              </div>
            </div>
          </div>
        </div>
      </section>


      {/* Round section */}
      <section id="round" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">THIS WEEK'S ROUND</div>
            <h2 className="text-[28px] font-black tracking-[-0.02em] text-[#121A2A] sm:text-[34px]">視界が広がる、もうひとつの判断材料。</h2>
            <p className="mt-2 text-sm leading-7 text-[#6B7285]">参加者の見通しを手がかりに、自分の立ち位置を確かめられる。</p>
          </div>
          {round && (
            <Link href={`/rounds/${round.id}`} className="rounded-xl border border-[#D8E1EC] bg-white px-5 py-3 text-sm font-bold text-[#243247] hover:bg-[#F8FAFC]">
              ラウンド詳細へ
            </Link>
          )}
        </div>

        <div className="panel mb-5 p-5 sm:p-6">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-extrabold text-[#182235]">通貨ペアを選択</h3>
            </div>
            <span className="text-xs font-semibold text-[#7A8699]">ペアを選ぶと予想画面へ移動します</span>
          </div>
          <div className="flex flex-wrap gap-2">
            {pairs.map((p) => {
              const r = getRound(`r-2026w-${p.symbol.toLowerCase()}`);
              const mine = user && r ? getPrediction(r.id, user.id) : null;
              const active = round?.pair === p.symbol;
              return (
                <Link
                  key={p.symbol}
                  href={`/rounds/${r?.id ?? `r-2026w-${p.symbol.toLowerCase()}`}`}
                  className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                    active
                      ? "border-[#121A2A] bg-[#121A2A] text-white"
                      : mine
                        ? "border-[#CFE8D8] bg-[#F3FAF6] text-[#1E7A4C] hover:bg-[#EAF6EF]"
                        : "border-[#DCE3EC] bg-white text-[#556274] hover:border-[#B9C8DD] hover:text-[#243247]"
                  }`}
                >
                  <span className="font-display">{p.label}</span>
                  {mine && <span className={`text-[10px] ${active ? "text-[#9BE7B6]" : "text-[#4D9A6A]"}`}>✓ 提出済</span>}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
          {/* Left: round card */}
          <div className="panel p-6 sm:p-7">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#EDF0F4] pb-5">
              <div className="flex items-center gap-4">
                <div className="flex">
                  <div className="grid h-11 w-11 place-items-center rounded-full border-2 border-white bg-[#F2F4F7] text-xl shadow-sm">🇺🇸</div>
                  <div className="-ml-2 grid h-11 w-11 place-items-center rounded-full border-2 border-white bg-[#F2F4F7] text-xl shadow-sm">🇯🇵</div>
                </div>
                <div>
                  <div className="font-display text-2xl font-extrabold tracking-tight text-[#13233D] sm:text-[28px]">USD / JPY</div>
                  <div className="mt-1 text-xs text-[#7A8699]">基準: 翌営業日終値 / 判定: 2週間後の終値</div>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-[#F4F7FB] px-3 py-2 text-xs font-bold text-[#556274] ring-1 ring-[#E6EAEF]">
                <span className="h-2 w-2 rounded-full bg-[#2FC86E] shadow-[0_0_0_4px_rgba(47,200,110,.12)]" />
                受付中
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-4">
              <div className="metric-card featured">
                <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">レーティング加重平均</div>
                <div className="font-display text-[28px] font-extrabold tracking-tight text-[#179456]">{formatPct(summary?.weightedAvg ?? null)}</div>
                <div className="mt-2 text-[11px] text-[#8693A5]">実績者の予想を重視</div>
              </div>
              <div className="metric-card">
                <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">単純平均</div>
                <div className="font-display text-[28px] font-extrabold tracking-tight text-[#179456]">{formatPct(summary?.simpleAvg ?? null)}</div>
                <div className="mt-2 text-[11px] text-[#8693A5]">全員の平均</div>
              </div>
              <div className="metric-card">
                <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">中央値</div>
                <div className="font-display text-[28px] font-extrabold tracking-tight text-[#243247]">{formatPct(summary?.median ?? null)}</div>
                <div className="mt-2 text-[11px] text-[#8693A5]">外れ値の影響を抑制</div>
              </div>
              <div className="metric-card">
                <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">参加者</div>
                <div className="font-display text-[28px] font-extrabold tracking-tight text-[#243247]">{summary?.count ?? 0}<span className="ml-1 text-base font-bold text-[#7A8699]">人</span></div>
                <div className="mt-2 text-[11px] text-[#8693A5]">予想提出済み</div>
              </div>
            </div>

            <div className="mt-6 rounded-2xl border border-[#EAEDEF] p-5">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <div className="text-sm font-extrabold text-[#243247]">予想の分布</div>
                <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#667085]">
                  <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#59C98A]" />強気 {Math.round(summary?.bullPct ?? 0)}%</span>
                  <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#D7DDE5]" />フラット {Math.round(summary?.flatPct ?? 0)}%</span>
                  <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#F08A8A]" />弱気 {Math.round(summary?.bearPct ?? 0)}%</span>
                </div>
              </div>
              <div className="flex h-4 overflow-hidden rounded-full bg-[#EDF1F5]">
                <div className="bg-[#F08A8A]" style={{ width: `${summary?.bearPct ?? 0}%` }} />
                <div className="bg-[#D7DDE5]" style={{ width: `${summary?.flatPct ?? 0}%` }} />
                <div className="bg-[#59C98A]" style={{ width: `${summary?.bullPct ?? 0}%` }} />
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-sm text-[#6B7285]">
                {myPrediction ? (
                  <>あなたの予想: <span className="font-display font-extrabold text-[#179456]">{formatPct(myPrediction.predictedRatePct)}</span>（提出済み・修正不可）</>
                ) : (
                  <>まだ予想していません。入力すると全員の予想が見られます。</>
                )}
              </p>
              <Link href={round ? `/rounds/${round.id}` : "#"} className="inline-flex items-center justify-center rounded-xl bg-[#121A2A] px-5 py-3 text-sm font-bold text-white hover:bg-[#1C2940]">
                {myPrediction ? "予想を確認する" : "予想を入力する"}
              </Link>
            </div>
          </div>

          {/* Right: ranking */}
          <div className="panel p-6 sm:p-7">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h3 className="text-base font-extrabold text-[#182235]">アクティブランキング</h3>
              <span className="rounded-lg bg-[#F4F6F8] px-2.5 py-1.5 text-[11px] font-bold text-[#667085]">TOP</span>
            </div>
            <div className="space-y-1">
              {topUsers.map((u, i) => (
                <div key={u.id} className="flex items-center justify-between gap-3 border-b border-[#EEF1F4] py-3 last:border-b-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`w-6 font-display text-sm font-extrabold ${i === 0 ? "text-[#D89B2B]" : "text-[#9AA4B2]"}`}>{i + 1}</div>
                    <div className="grid h-9 w-9 place-items-center rounded-[10px] bg-[#F2F4F7] text-xs font-extrabold text-[#5E6D80]">{u.name.slice(0,1).toUpperCase()}</div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="truncate text-sm font-bold text-[#243247]">{u.name}</span>
                        {u.isDeveloper && <span className="rounded bg-[#121A2A] px-1.5 py-0.5 text-[9px] font-extrabold text-[#7CFF9B]">DEV</span>}
                      </div>
                      <div className="text-[11px] text-[#8A96A8]">参加 {u.participationCount} 回</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-display text-base font-extrabold text-[#182235]">{u.rating}</div>
                    <div className="text-[11px] font-bold text-[#179456]">Rating</div>
                  </div>
                </div>
              ))}
            </div>
            <Link href="/rankings" className="mt-5 inline-flex text-sm font-bold text-[#2E6B9E] hover:underline">
              ランキングをすべて見る →
            </Link>

            <div className="mt-6 rounded-2xl bg-[#F7F9FB] p-5 ring-1 ring-[#EAEDEF]">
              <div className="text-sm font-extrabold text-[#182235]">一回の予想が、次の信用につながる。</div>
              <p className="mt-2 text-xs leading-6 text-[#6B7285]">予想は締切後にロック。結果が出たら、誤差・方向・レーティングに反映されます。</p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
