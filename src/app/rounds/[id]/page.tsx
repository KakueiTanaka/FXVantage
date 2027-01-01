import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getPrediction, getRound, getRoundSummary, getUsersById, listPredictions, listRoundsByPair, listSupportedPairs, listUsers } from "@/lib/store";
import { calcSummary, formatDateJa, formatMonthDay, formatPct } from "@/lib/logic";
import { PredictionForm } from "@/components/PredictionForm";
import { PairHistoryChart } from "@/components/PairHistoryChart";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const round = await getRound(id);
  if (!round) return { title: "ラウンド" };
  const title = `${round.pairLabel} 予想ラウンド`;
  const description = `${round.pairLabel}の2週間後騰落率を予想するラウンド。みんなの予想や集計、ランキングを確認できます。`;
  return {
    title,
    description,
    alternates: { canonical: `/rounds/${round.id}` },
    openGraph: { title: `${title} | FX Vantage`, description, url: `/rounds/${round.id}` },
    twitter: { card: "summary", title: `${title} | FX Vantage`, description },
  };
}

function fmtDeadline(iso: string) {
  const d = new Date(iso);
  return d.toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" });
}

export default async function RoundPage({ params }: Props) {
  const { id } = await params;
  const round = await getRound(id);
  if (!round) notFound();

  const user = await getCurrentUser();
  const myPrediction = user ? await getPrediction(round.id, user.id) : null;
  const summary = await getRoundSummary(round.id);
  const usersById = await getUsersById();
  const predictions = await listPredictions(round.id);
  const canSeeAll = !!myPrediction || round.status === "settled";
  const pairs = listSupportedPairs();

  const rankedUsers = [...usersById.values()].sort((a, b) => b.rating - a.rating);
  const rankMap = new Map(rankedUsers.map((u, i) => [u.id, i + 1]));
  const myRank = user ? rankMap.get(user.id) : null;
  const topUsers = (await listUsers()).slice(0, 5);

  const pairRounds = await listRoundsByPair(round.pair);
  const historyPoints = (await Promise.all(
    pairRounds
      .filter((r) => r.status === "settled" || r.actualRatePct != null)
      .map(async (r) => {
        const preds = await listPredictions(r.id);
        const s = calcSummary(preds, usersById);
        const mine = user ? await getPrediction(r.id, user.id) : null;
        const d = new Date(r.deadline);
        return {
          label: `${d.getMonth() + 1}/${d.getDate()}`,
          actual: r.actualRatePct,
          avg: s.simpleAvg,
          weightedAvg: s.weightedAvg,
          mine: mine?.predictedRatePct ?? null,
        };
      })
  ));

  const pairItems = await Promise.all(pairs.map(async (p) => {
    const r = await getRound(`r-2026w-${p.symbol.toLowerCase()}`);
    const mine = user && r ? await getPrediction(r.id, user.id) : null;
    return { ...p, roundId: r?.id ?? `r-2026w-${p.symbol.toLowerCase()}`, mine: !!mine, active: p.symbol === round.pair };
  }));

  const base = new Date(round.baseDate);
  const day = base.getDay() === 0 ? 7 : base.getDay();
  const weekStart = new Date(base); weekStart.setDate(base.getDate() - (day - 1));
  const weekEnd = new Date(weekStart); weekEnd.setDate(weekStart.getDate() + 6);
  const yearStart = new Date(base.getFullYear(), 0, 1);
  const roundNo = Math.floor((base.getTime() - yearStart.getTime()) / (7 * 24 * 60 * 60 * 1000)) + 1;
  const fmt = (x: Date) => `${x.getMonth() + 1}月${x.getDate()}日`;

  return (
    <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8 sm:py-10">
      <div className="mb-6">
        <Link href="/" className="text-sm font-semibold text-[#6B7285] hover:text-[#121826]">← トップへ戻る</Link>
      </div>

      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">
            {`ROUND ${roundNo}（${fmt(weekStart)} 〜 ${fmt(weekEnd)}）`}
          </div>
          <h1 className="font-display text-[34px] font-extrabold tracking-tight text-[#121A2A] sm:text-[42px]">{round.pairLabel}</h1>
          <p className="mt-2 text-sm text-[#6B7285]">
            基準: {round.baseLabel}（{formatDateJa(round.baseDate)}） / 判定: {round.targetLabel}（{formatDateJa(round.targetDate)}）
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <div className="rounded-2xl border border-[#E7E9EE] bg-white px-4 py-3">
            <div className="text-[11px] font-bold text-[#7A8699]">締切</div>
            <div className="mt-1 text-sm font-bold text-[#243247]">{fmtDeadline(round.deadline)}</div>
          </div>
          <div className="rounded-2xl border border-[#E7E9EE] bg-white px-4 py-3">
            <div className="text-[11px] font-bold text-[#7A8699]">状態</div>
            <div className="mt-1 text-sm font-bold text-[#243247]">{round.status === "open" ? "受付中" : round.status === "locked" ? "締切済み" : "確定"}</div>
          </div>
          <div className="rounded-2xl border border-[#E7E9EE] bg-white px-4 py-3">
            <div className="text-[11px] font-bold text-[#7A8699]">参加者</div>
            <div className="mt-1 font-display text-sm font-extrabold text-[#243247]">{summary.count}人</div>
          </div>
        </div>
      </div>

      {/* Pair selector */}
      <div className="panel mb-6 p-5 sm:p-6">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-extrabold text-[#182235]">通貨ペアを選択</h2>
          </div>
          <div className="text-xs font-semibold text-[#7A8699]">選択中: <span className="font-display font-extrabold text-[#182235]">{round.pairLabel}</span></div>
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
              {p.mine && <span className={`text-[10px] ${p.active ? "text-[#9BE7B6]" : "text-[#4D9A6A]"}`}>✓</span>}
            </Link>
          ))}
        </div>
      </div>

      {round.status === "settled" && round.actualRatePct != null && (
        <div className="mb-6 rounded-2xl border border-[#D5EBDD] bg-[#F3FAF6] p-5">
          <div className="text-sm font-extrabold text-[#1E7A4C]">結果確定</div>
          <div className="mt-2 flex flex-wrap gap-6 text-sm text-[#2F5F46]">
            <span>実績: <span className="font-display font-extrabold">{formatPct(round.actualRatePct)}</span></span>
            {round.basePrice != null && <span>基準価格: {round.basePrice}</span>}
            {round.targetPrice != null && <span>判定価格: {round.targetPrice}</span>}
            {myPrediction && <span>あなたの誤差: <span className="font-display font-bold">{Math.abs(myPrediction.predictedRatePct - round.actualRatePct).toFixed(2)}%pt</span></span>}
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]">
        <div className="space-y-5">
          <div className="panel p-6 sm:p-7">
            <div className="mb-5 flex items-start justify-between gap-4">
              <div>
                <h2 className="text-lg font-extrabold text-[#182235]">あなたの予想</h2>
                <p className="mt-1 text-sm text-[#6B7285]">2週間後の騰落率を入力してください。</p>
              </div>
              {myPrediction && (
                <span className="inline-flex items-center gap-2 rounded-full bg-[#ECF8F1] px-3 py-2 text-xs font-bold text-[#1E7A4C]">
                  提出済み {formatPct(myPrediction.predictedRatePct)}
                </span>
              )}
            </div>

            {!user ? (
              <div className="rounded-2xl border border-[#E7E9EE] bg-[#F8FAFC] p-6">
                <p className="text-sm leading-7 text-[#556274]">予想を入力するにはログインが必要です。ログインすると、提出後にみんなの予想と集計を見られます。</p>
                <Link href={`/login?next=/rounds/${round.id}`} className="mt-4 inline-flex rounded-xl bg-[#121A2A] px-5 py-3 text-sm font-bold text-white hover:bg-[#1C2940]">
                  ログインして予想する
                </Link>
              </div>
            ) : (
              <div className="rounded-2xl border border-[#E7EBF0] bg-[#F7F9FB] p-5">
                <PredictionForm roundId={round.id} initialValue={myPrediction?.predictedRatePct ?? null} disabled={round.status !== "open" || !!myPrediction} />
              </div>
            )}
          </div>

          <div className="panel p-6 sm:p-7">
            <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#182235]">集計</h2>
                <p className="mt-1 text-sm text-[#6B7285]">
                  {canSeeAll ? `${summary.count}件の予想を集計` : "予想を提出すると集計と全員の予想が見られます。"}
                </p>
              </div>
              {canSeeAll && <span className="rounded-full bg-[#ECF8F1] px-3 py-2 text-xs font-bold text-[#1E7A4C]">公開中</span>}
            </div>

            {!canSeeAll ? (
              <div className="rounded-2xl border border-dashed border-[#D7DFE9] bg-[#FAFBFC] p-8 text-center">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[#F2F5F9] text-xl">🔒</div>
                <p className="text-sm font-bold text-[#243247]">提出後に表示されます</p>
                <p className="mt-2 text-xs leading-6 text-[#7A8699]">先に自分の予想を入力すると、みんなの予想・集計・分布が表示されます。</p>
              </div>
            ) : (
              <>
                <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="metric-card featured">
                    <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">レーティング加重平均</div>
                    <div className="font-display text-[28px] font-extrabold tracking-tight text-[#179456]">{formatPct(summary.weightedAvg)}</div>
                    <div className="mt-2 text-[11px] text-[#8693A5]">実績を反映した集計</div>
                  </div>
                  <div className="metric-card">
                    <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">単純平均</div>
                    <div className="font-display text-[28px] font-extrabold tracking-tight text-[#243247]">{formatPct(summary.simpleAvg)}</div>
                    <div className="mt-2 text-[11px] text-[#8693A5]">全員の平均</div>
                  </div>
                  <div className="metric-card">
                    <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">中央値</div>
                    <div className="font-display text-[28px] font-extrabold tracking-tight text-[#243247]">{formatPct(summary.median)}</div>
                    <div className="mt-2 text-[11px] text-[#8693A5]">外れ値の影響を抑制</div>
                  </div>
                  <div className="metric-card">
                    <div className="mb-2 text-[11px] font-bold text-[#6F7C90]">上位20%平均</div>
                    <div className="font-display text-[28px] font-extrabold tracking-tight text-[#243247]">{formatPct(summary.top20Avg)}</div>
                    <div className="mt-2 text-[11px] text-[#8693A5]">実績上位の平均</div>
                  </div>
                </div>

                <div className="mt-5 rounded-2xl border border-[#EAEDEF] p-5">
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="text-sm font-extrabold text-[#243247]">予想の分布</div>
                    <div className="flex flex-wrap gap-4 text-xs font-semibold text-[#667085]">
                      <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#59C98A]" />強気 {Math.round(summary.bullPct)}%</span>
                      <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#D7DDE5]" />フラット {Math.round(summary.flatPct)}%</span>
                      <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-2.5 rounded-full bg-[#F08A8A]" />弱気 {Math.round(summary.bearPct)}%</span>
                    </div>
                  </div>
                  <div className="flex h-4 overflow-hidden rounded-full bg-[#EDF1F5]">
                    <div className="bg-[#F08A8A]" style={{ width: `${summary.bearPct}%` }} />
                    <div className="bg-[#D7DDE5]" style={{ width: `${summary.flatPct}%` }} />
                    <div className="bg-[#59C98A]" style={{ width: `${summary.bullPct}%` }} />
                  </div>
                </div>
              </>
            )}
          </div>

          <div className="panel overflow-hidden" id="predictions">
            <div className="border-b border-[#EDF0F4] p-6 sm:p-7">
              <h2 className="text-lg font-extrabold text-[#182235]">みんなの予想</h2>
              <p className="mt-1 text-sm text-[#6B7285]">
                {canSeeAll ? "提出済みユーザーに公開。レーティングが高い予想ほど集計に反映されます。" : "あなたが予想を提出すると表示されます。"}
              </p>
            </div>
            {!canSeeAll ? (
              <div className="p-8 text-center text-sm text-[#7A8699]">🔒 予想提出後に表示されます</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full text-sm">
                  <thead className="bg-[#FAFBFC] text-left text-[11px] font-extrabold tracking-wide text-[#7A8699]">
                    <tr>
                      <th className="px-5 py-3">ユーザー</th>
                      <th className="px-5 py-3">予想</th>
                      <th className="px-5 py-3">レーティング</th>
                      <th className="px-5 py-3">順位</th>
                      <th className="px-5 py-3">平均との差</th>
                      <th className="px-5 py-3">投稿時刻</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions
                      .slice()
                      .sort((a, b) => (usersById.get(b.userId)?.rating ?? 0) - (usersById.get(a.userId)?.rating ?? 0))
                      .map((p) => {
                        const u = usersById.get(p.userId);
                        const isMe = user?.id === p.userId;
                        const diff = summary.weightedAvg == null ? null : p.predictedRatePct - summary.weightedAvg;
                        return (
                          <tr key={p.id} className={`border-t border-[#EDF0F4] ${isMe ? "bg-[#F7FAFF]" : "hover:bg-[#FAFCFF]"}`}>
                            <td className="px-5 py-3">
                              <div className="flex items-center gap-3">
                                <div className={`grid h-8 w-8 place-items-center rounded-full text-[11px] font-extrabold ${u?.isDeveloper ? "bg-[#121A2A] text-[#7CFF9B]" : "bg-[#EEF2F7] text-[#5E6D80]"}`}>{(u?.name ?? "?").slice(0,1).toUpperCase()}</div>
                                <span className="font-bold text-[#344054]">{u?.name ?? "unknown"}</span>
                                {u?.isDeveloper && <span className="rounded-md bg-[#121A2A] px-2 py-0.5 text-[10px] font-extrabold text-[#7CFF9B]">DEV</span>}
                                {isMe && <span className="rounded-md bg-[#EAF1FF] px-2 py-0.5 text-[10px] font-extrabold text-[#2E6BFF]">あなた</span>}
                              </div>
                            </td>
                            <td className={`px-5 py-3 font-display font-extrabold ${p.predictedRatePct >= 0 ? "text-[#179456]" : "text-[#D75C5C]"}`}>{formatPct(p.predictedRatePct)}</td>
                            <td className="px-5 py-3 font-display font-bold text-[#344054]">{u?.rating ?? "-"}</td>
                            <td className="px-5 py-3 text-[#667085]">#{rankMap.get(p.userId) ?? "-"}</td>
                            <td className="px-5 py-3 text-[#667085]">{diff == null ? "-" : `${diff > 0 ? "+" : ""}${diff.toFixed(2)}%pt`}</td>
                            <td className="px-5 py-3 text-[#7A8699]">{new Date(p.submittedAt).toLocaleTimeString("ja-JP", { hour: "2-digit", minute: "2-digit" })}</td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <PairHistoryChart points={historyPoints} pairLabel={round.pairLabel} />
        </div>

        <div className="space-y-5">
          <div className="panel p-6">
            <h3 className="text-base font-extrabold text-[#182235]">あなたのポジション</h3>
            {user && myPrediction ? (
              <div className="mt-4 space-y-4">
                <div className="rounded-2xl bg-[#121A2A] p-5 text-white">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="grid h-11 w-11 place-items-center rounded-xl bg-[#F2C86A] text-sm font-extrabold text-[#5A3D00]">{user.name.slice(0,2).toUpperCase()}</div>
                      <div>
                        <div className="font-bold">{user.name}</div>
                        <div className="mt-1 text-xs text-[#9AA8BC]">参加 {user.participationCount} 回 / 連続 {user.streak} 週</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-[11px] text-[#9AA8BC]">Rating</div>
                      <div className="font-display text-3xl font-extrabold text-[#7CFF9B]">{user.rating}</div>
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-3 gap-2">
                    <div className="rounded-xl bg-white/5 p-3">
                      <div className="text-[10px] font-bold text-[#9AA8BC]">あなたの予想</div>
                      <div className="mt-1 font-display text-lg font-extrabold">{formatPct(myPrediction.predictedRatePct)}</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                      <div className="text-[10px] font-bold text-[#9AA8BC]">平均との差</div>
                      <div className="mt-1 font-display text-lg font-extrabold">{summary.weightedAvg == null ? "-" : `${(myPrediction.predictedRatePct - summary.weightedAvg) > 0 ? "+" : ""}${(myPrediction.predictedRatePct - summary.weightedAvg).toFixed(2)}pt`}</div>
                    </div>
                    <div className="rounded-xl bg-white/5 p-3">
                      <div className="text-[10px] font-bold text-[#9AA8BC]">順位</div>
                      <div className="mt-1 font-display text-lg font-extrabold">#{myRank ?? "-"}</div>
                    </div>
                  </div>
                </div>
                <p className="text-xs leading-6 text-[#6B7285]">
                  結果確定後、実績（誤差）があなたのレーティングに反映されます。
                </p>
              </div>
            ) : (
              <div className="mt-4 rounded-2xl border border-[#EAEDEF] bg-[#FAFBFC] p-5 text-sm leading-7 text-[#6B7285]">
                {user ? "まだこのラウンドの予想がありません。予想を入力すると、あなたのポジションが表示されます。" : "ログインして予想すると、あなたのポジションとレーティングが表示されます。"}
              </div>
            )}
          </div>

          <div className="panel p-6">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#182235]">ランキング</h3>
              <Link href="/rankings" className="text-xs font-bold text-[#2E6B9E] hover:underline">すべて見る</Link>
            </div>
            <div className="space-y-1">
              {topUsers.map((u, i) => (
                <div key={u.id} className="flex items-center justify-between gap-3 border-b border-[#EEF1F4] py-3 last:border-b-0">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className={`w-5 font-display text-sm font-extrabold ${i === 0 ? "text-[#D89B2B]" : "text-[#9AA4B2]"}`}>{i + 1}</div>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-bold text-[#243247]">{u.name}{user?.id === u.id ? "（あなた）" : ""}{u.isDeveloper ? " [DEV]" : ""}</div>
                      <div className="text-[11px] text-[#8A96A8]">参加 {u.participationCount}回</div>
                    </div>
                  </div>
                  <div className="font-display text-sm font-extrabold text-[#182235]">{u.rating}</div>
                </div>
              ))}
            </div>
          </div>

          <div className="panel p-6">
            <h3 className="text-base font-extrabold text-[#182235]">このラウンドのルール</h3>
            <ul className="mt-3 space-y-2 text-sm leading-6 text-[#6B7285]">
              <li>・予想対象: 今週の最終営業日参照レート（{formatDateJa(round.baseDate)}）から2週間後（{formatDateJa(round.targetDate)}）の騰落率（%）</li>
              <li>・判定レート: ECB参照レート（Frankfurter経由、クロスレートは算出）</li>
              <li>・提出は1回のみ（修正不可）</li>
              <li>・提出後に他の参加者の予想が見られます</li>
              <li>・実績はレーティングに反映されます</li>
            </ul>
            <Link href="/rules" className="mt-4 inline-flex text-sm font-bold text-[#2E6B9E] hover:underline">
              ルールをすべて見る →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
