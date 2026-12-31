import Link from "next/link";
import { getOpenRound, getRoundSummary, getPrediction, listSupportedPairs, listUsers, getRound } from "@/lib/store";
import { getCurrentUser } from "@/lib/auth";
import { formatDateJa, formatMonthDay, formatPct } from "@/lib/logic";

export default async function Home() {
  const round = await getOpenRound();
  const user = await getCurrentUser();
  const summary = round ? await getRoundSummary(round.id) : null;
  const myPrediction = round && user ? await getPrediction(round.id, user.id) : null;
  const topUsers = (await listUsers()).slice(0, 3);
  const pairs = listSupportedPairs();
  const pairItems = await Promise.all(pairs.map(async (p) => {
    const r = await getRound(`r-2026w-${p.symbol.toLowerCase()}`);
    const mine = user && r ? await getPrediction(r.id, user.id) : null;
    return { ...p, roundId: r?.id ?? `r-2026w-${p.symbol.toLowerCase()}`, mine: !!mine, active: round?.pair === p.symbol };
  }));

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
              <span className="block text-[#7CFF9B]">どこまで通用する？</span>
            </h1>
            <p className="mt-6 max-w-2xl text-[15px] leading-[1.95] text-[#AEBBCD] sm:text-[17px]">
              一歩踏み出すと、実績に裏づけられた見通しが集まってくる。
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
                  <div className="mt-1 text-xs text-[#93A3B8]">
                    {round ? `${formatDateJa(round.baseDate)} → ${formatDateJa(round.targetDate)}` : "今週 → 2週間後"}
                  </div>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(242,200,106,0.22)] bg-[rgba(242,200,106,0.12)] px-3 py-2 text-xs font-bold text-[#F2D48A]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#F2C86A]" />
                受付中
              </div>
            </div>

            <div className="rounded-[18px] border border-white/8 bg-white/4 p-5">
              <div className="mb-4 text-xs font-bold text-[#93A3B8]">予想の先に広がる視界</div>
              <div className="space-y-3">
                <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-3">
                  <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[rgba(124,255,155,0.12)] text-[#7CFF9B]">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M3 17l5-5 4 4 7-8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/><path d="M14 8h5v5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/></svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#F3F6FA]">みんなの見通し</div>
                    <div className="mt-1 text-xs leading-5 text-[#9AA8BC]">参加者の予想分布や全体の傾向を確認できます。</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-3">
                  <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[rgba(91,140,255,0.16)] text-[#8FB2FF]">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l7 3v5c0 5-3 7.5-7 9-4-1.5-7-4-7-9V6l7-3Z" stroke="currentColor" strokeWidth="1.8"/><path d="m9 12 2 2 4-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/></svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#F3F6FA]">実績つきの見通し</div>
                    <div className="mt-1 text-xs leading-5 text-[#9AA8BC]">予想の実績が見えるので、見通しの質を見分けやすくなります。</div>
                  </div>
                </div>
                <div className="flex items-start gap-3 rounded-xl bg-white/[0.04] p-3">
                  <div className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[rgba(242,200,106,0.14)] text-[#F2D48A]">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke="currentColor" strokeWidth="1.8"/><circle cx="12" cy="12" r="2" fill="currentColor"/></svg>
                  </div>
                  <div>
                    <div className="text-sm font-bold text-[#F3F6FA]">全体との比較</div>
                    <div className="mt-1 text-xs leading-5 text-[#9AA8BC]">自分の予想が全体の中でどう位置づくか確認できます。</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between gap-4 rounded-[14px] border border-white/7 bg-white/4 px-4 py-3">
              <div className="text-xs text-[#9AA8BC]">参加中 <span className="font-display font-bold text-[#F3F6FA]">{summary?.count ?? 0}</span> 人</div>
              <Link href={round ? `/rounds/${round.id}` : "/login"} className="text-xs font-bold text-[#7CFF9B] hover:underline">
                予想して見通しの全体像を見る →
              </Link>
            </div>
          </div>
        </div>
      </section>


      {/* Round section */}
      <section id="round" className="mx-auto max-w-7xl px-5 py-10 sm:px-8 sm:py-14">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">
              {round ? (() => {
                const base = new Date(round.baseDate);
                const day = base.getDay() === 0 ? 7 : base.getDay(); // Mon=1..Sun=7
                const start = new Date(base); start.setDate(base.getDate() - (day - 1));
                const end = new Date(start); end.setDate(start.getDate() + 6);
                const yearStart = new Date(base.getFullYear(), 0, 1);
                const n = Math.floor((base.getTime() - yearStart.getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;
                const fmt = (x: Date) => `${x.getMonth() + 1}月${x.getDate()}日`;
                return `ROUND ${n}（${fmt(start)} 〜 ${fmt(end)}）`;
              })() : "ROUND"}
            </div>
            <h2 className="text-[28px] font-black tracking-[-0.02em] text-[#121A2A] sm:text-[34px]">視界が広がる、もうひとつの判断材料。</h2>
            <p className="mt-2 text-sm leading-7 text-[#6B7285]">参加者の見通しを、実績とあわせて確かめられる。</p>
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
            {pairItems.map((p) => (
              <Link
                key={p.symbol}
                href={`/rounds/${p.roundId}`}
                className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-bold transition ${
                  p.active
                    ? "border-[#121A2A] bg-[#121A2A] text-white"
                    : p.mine
                      ? "border-[#CFE8D8] bg-[#F3FAF6] text-[#1E7A4C] hover:bg-[#EAF6EF]"
                      : "border-[#DCE3EC] bg-white text-[#556274] hover:border-[#B9C8DD] hover:text-[#243247]"
                }`}
              >
                <span className="font-display">{p.label}</span>
                {p.mine && <span className={`text-[10px] ${p.active ? "text-[#9BE7B6]" : "text-[#4D9A6A]"}`}>✓ 提出済</span>}
              </Link>
            ))}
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
                  <div className="mt-1 text-xs text-[#7A8699]">
                    基準: {round ? formatDateJa(round.baseDate) : "-"} / 判定: {round ? formatDateJa(round.targetDate) : "-"}
                  </div>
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
