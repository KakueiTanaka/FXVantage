import Link from "next/link";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getRound, listPredictionsByUser } from "@/lib/store";
import { formatPct } from "@/lib/logic";
import { BulkCsvImport } from "@/components/BulkCsvImport";
import { PairHistoryChart } from "@/components/PairHistoryChart";

export default async function MyPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?next=/me");

  const predictions = listPredictionsByUser(user.id);
  const settled = predictions.filter((p) => {
    const r = getRound(p.roundId);
    return r?.status === "settled" && r.actualRatePct != null;
  });
  const openCount = predictions.length - settled.length;
  const avgError =
    settled.length > 0
      ? settled.reduce((sum, p) => {
          const r = getRound(p.roundId)!;
          return sum + Math.abs(p.predictedRatePct - (r.actualRatePct as number));
        }, 0) / settled.length
      : null;

  const myHistoryPoints = settled
    .map((p) => {
      const r = getRound(p.roundId)!;
      const d = new Date(r.deadline);
      return {
        label: `${r.pair.slice(0, 3)}/${r.pair.slice(3, 6)} ${d.getMonth() + 1}/${d.getDate()}`,
        actual: r.actualRatePct,
        avg: null,
        weightedAvg: null,
        mine: p.predictedRatePct,
      };
    })
    .reverse();

  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="mb-8">
        <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">MY PAGE</div>
        <h1 className="text-3xl font-black tracking-tight text-[#121A2A] sm:text-4xl">マイページ</h1>
        <p className="mt-3 text-sm leading-7 text-[#6B7285]">あなたのプロフィールと予想履歴です。</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[.88fr_1.12fr]">
        <div className="space-y-5">
          <div className="panel p-6 sm:p-7">
            <div className="flex items-center gap-4">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-[#F2EBDD] text-lg font-extrabold text-[#8A5A00] ring-1 ring-[#E8DCC6]">
                {user.name.slice(0, 2).toUpperCase()}
              </div>
              <div>
                <div className="text-xl font-extrabold text-[#182235]">{user.name}</div>
                <div className="mt-1 text-sm text-[#7A8699]">FX Vantage 参加者</div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3">
              <div className="rounded-2xl bg-[#121A2A] p-4 text-white">
                <div className="text-[11px] font-bold text-[#9AA8BC]">Rating</div>
                <div className="mt-2 font-display text-3xl font-extrabold text-[#7CFF9B]">{user.rating}</div>
              </div>
              <div className="metric-card">
                <div className="text-[11px] font-bold text-[#6F7C90]">参加回数</div>
                <div className="mt-2 font-display text-3xl font-extrabold text-[#182235]">{user.participationCount}</div>
              </div>
              <div className="metric-card">
                <div className="text-[11px] font-bold text-[#6F7C90]">平均誤差</div>
                <div className="mt-2 font-display text-2xl font-extrabold text-[#182235]">
                  {avgError == null ? "-" : `${avgError.toFixed(2)}%pt`}
                </div>
              </div>
              <div className="metric-card">
                <div className="text-[11px] font-bold text-[#6F7C90]">方向的中率</div>
                <div className="mt-2 font-display text-2xl font-extrabold text-[#182235]">
                  {user.directionHitRate == null ? "-" : `${Math.round(user.directionHitRate * 100)}%`}
                </div>
              </div>
            </div>
          </div>

          <div className="panel p-6">
            <h2 className="text-base font-extrabold text-[#182235]">サマリー</h2>
            <div className="mt-4 space-y-3 text-sm">
              <div className="flex items-center justify-between border-b border-[#EEF1F4] pb-3">
                <span className="text-[#6B7285]">提出済み予想</span>
                <span className="font-display font-bold text-[#182235]">{predictions.length}件</span>
              </div>
              <div className="flex items-center justify-between border-b border-[#EEF1F4] pb-3">
                <span className="text-[#6B7285]">結果確定</span>
                <span className="font-display font-bold text-[#182235]">{settled.length}件</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7285]">受付中</span>
                <span className="font-display font-bold text-[#179456]">{openCount}件</span>
              </div>
            </div>
            <div className="mt-5 rounded-2xl bg-[#F7F9FB] p-4 text-xs leading-6 text-[#6B7285] ring-1 ring-[#EAEDEF]">
              予想は提出後に修正できません。結果確定後に誤差がレーティングへ反映されます。
            </div>
          </div>

          <BulkCsvImport />
        </div>

        <div className="panel overflow-hidden">
          <div className="border-b border-[#EDF0F4] p-6">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-extrabold text-[#182235]">予想履歴</h2>
                <p className="mt-1 text-sm text-[#6B7285]">提出済みの予想を一覧で確認できます。</p>
              </div>
              <div className="flex gap-2 text-xs">
                <span className="rounded-full bg-[#F4F6F8] px-3 py-1.5 font-bold text-[#667085]">全 {predictions.length}</span>
                <span className="rounded-full bg-[#ECF8F1] px-3 py-1.5 font-bold text-[#1E7A4C]">受付中 {openCount}</span>
              </div>
            </div>
          </div>

          {predictions.length === 0 ? (
            <div className="p-8 text-sm text-[#7A8699]">
              まだ予想がありません。{" "}
              <Link href="/#round" className="font-bold text-[#2E6B9E] hover:underline">ラウンドへ</Link>
            </div>
          ) : (
            <>
              {/* Mobile/compact cards */}
              <div className="divide-y divide-[#EDF0F4] md:hidden">
                {predictions.map((p) => {
                  const round = getRound(p.roundId);
                  const settledRound = round?.status === "settled" && round.actualRatePct != null;
                  const diff = settledRound ? p.predictedRatePct - (round!.actualRatePct as number) : null;
                  return (
                    <div key={p.id} className="p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <Link href={round ? `/rounds/${round.id}` : "#"} className="font-display text-base font-extrabold text-[#182235] hover:underline">
                            {round?.pairLabel ?? "-"}
                          </Link>
                          <div className="mt-1 text-[11px] text-[#7A8699]">
                            {new Date(p.submittedAt).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })} 提出
                          </div>
                        </div>
                        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${settledRound ? "bg-[#F2F4F7] text-[#667085]" : "bg-[#ECF8F1] text-[#1E7A4C]"}`}>
                          {settledRound ? "確定" : "受付中"}
                        </span>
                      </div>
                      <div className="mt-3 grid grid-cols-3 gap-2">
                        <div className="rounded-xl bg-[#F8FAFC] p-3">
                          <div className="text-[10px] font-bold text-[#7A8699]">予想</div>
                          <div className={`mt-1 font-display text-lg font-extrabold ${p.predictedRatePct >= 0 ? "text-[#179456]" : "text-[#D75C5C]"}`}>{formatPct(p.predictedRatePct)}</div>
                        </div>
                        <div className="rounded-xl bg-[#F8FAFC] p-3">
                          <div className="text-[10px] font-bold text-[#7A8699]">実績</div>
                          <div className="mt-1 font-display text-lg font-extrabold text-[#243247]">{settledRound ? formatPct(round!.actualRatePct) : "-"}</div>
                        </div>
                        <div className="rounded-xl bg-[#F8FAFC] p-3">
                          <div className="text-[10px] font-bold text-[#7A8699]">誤差</div>
                          <div className="mt-1 font-display text-lg font-extrabold text-[#243247]">{diff == null ? "-" : `${Math.abs(diff).toFixed(2)}pt`}</div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Desktop table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="min-w-full text-sm">
                  <thead className="bg-[#FAFBFC] text-left text-[11px] font-extrabold tracking-wide text-[#7A8699]">
                    <tr>
                      <th className="px-5 py-3">ペア</th>
                      <th className="px-5 py-3">あなたの予想</th>
                      <th className="px-5 py-3">実績</th>
                      <th className="px-5 py-3">誤差</th>
                      <th className="px-5 py-3">状態</th>
                      <th className="px-5 py-3">提出日時</th>
                    </tr>
                  </thead>
                  <tbody>
                    {predictions.map((p) => {
                      const round = getRound(p.roundId);
                      const settledRound = round?.status === "settled" && round.actualRatePct != null;
                      const diff = settledRound ? p.predictedRatePct - (round!.actualRatePct as number) : null;
                      return (
                        <tr key={p.id} className="border-t border-[#EDF0F4] hover:bg-[#FAFCFF]">
                          <td className="px-5 py-3">
                            {round ? (
                              <Link href={`/rounds/${round.id}`} className="font-display font-bold text-[#243247] hover:underline">
                                {round.pairLabel}
                              </Link>
                            ) : "-"}
                          </td>
                          <td className={`px-5 py-3 font-display font-extrabold ${p.predictedRatePct >= 0 ? "text-[#179456]" : "text-[#D75C5C]"}`}>
                            {formatPct(p.predictedRatePct)}
                          </td>
                          <td className="px-5 py-3 font-display font-bold text-[#243247]">{settledRound ? formatPct(round!.actualRatePct) : <span className="font-normal text-[#98A2B3]">確定待ち</span>}</td>
                          <td className="px-5 py-3 text-[#667085]">{diff == null ? "-" : `${Math.abs(diff).toFixed(2)}%pt`}</td>
                          <td className="px-5 py-3">
                            <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${settledRound ? "bg-[#F2F4F7] text-[#667085]" : "bg-[#ECF8F1] text-[#1E7A4C]"}`}>
                              {settledRound ? "確定" : "受付中"}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-[#7A8699]">
                            {new Date(p.submittedAt).toLocaleString("ja-JP", { month: "numeric", day: "numeric", hour: "2-digit", minute: "2-digit" })}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="mt-5">
        <PairHistoryChart points={myHistoryPoints} pairLabel="自分の予想" />
      </div>
    </main>
  );
}
