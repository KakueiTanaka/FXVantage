import type { Metadata } from "next";
import { createClient } from "@supabase/supabase-js";
import { listUsers } from "@/lib/store";

export const metadata: Metadata = {
  title: "?????",
  description: "FX Vantage?????????????????????????????????",
  alternates: { canonical: "/rankings" },
};
import { getSupabaseAdmin, hasSupabase } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

type RankingUser = {
  id: string;
  name: string;
  rating: number;
  participationCount: number;
  avgAbsError: number | null;
  directionHitRate: number | null;
  streak: number;
  isDeveloper?: boolean;
};

function devNameSet() {
  const raw = process.env.DEVELOPER_NAMES || process.env.NEXT_PUBLIC_DEVELOPER_NAMES || "";
  return new Set(raw.split(",").map((s) => s.trim().toLowerCase()).filter(Boolean));
}

async function getRankings(): Promise<{ users: RankingUser[]; source: "supabase" | "local" }> {
  const devs = devNameSet();
  if (hasSupabase()) {
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("profiles")
      .select("id, display_name, rating, participation_count, avg_abs_error, direction_hit_rate, streak, is_developer")
      .order("rating", { ascending: false })
      .limit(100);
    if (!error && data) {
      return {
        source: "supabase",
        users: data.map((r: any) => ({
          id: String(r.id),
          name: r.display_name,
          rating: r.rating ?? 1500,
          participationCount: r.participation_count ?? 0,
          avgAbsError: r.avg_abs_error == null ? null : Number(r.avg_abs_error),
          directionHitRate: r.direction_hit_rate == null ? null : Number(r.direction_hit_rate),
          streak: r.streak ?? 0,
          isDeveloper: !!r.is_developer || devs.has(String(r.display_name).toLowerCase()),
        })),
      };
    }
    // fall through to local on error
  }
  const local = await listUsers();
  return { source: "local", users: local.map((u) => ({ ...u, isDeveloper: !!u.isDeveloper || devs.has(u.name.toLowerCase()) })) };
}

export default async function RankingsPage() {
  const { users, source } = await getRankings();
  return (
    <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8">
      <div className="mb-8">
        <div className="mb-2 text-xs font-extrabold tracking-[0.1em] text-[#5B7BA6]">RANKINGS</div>
        <h1 className="text-3xl font-black tracking-tight text-[#121A2A] sm:text-4xl">ランキング</h1>
        <p className="mt-3 text-sm leading-7 text-[#6B7285]">
          予想の精度（誤差）に基づくレーティングです。
        </p>
        {source === "local" && !hasSupabase() && (
          <p className="mt-2 text-xs text-[#9A6A2A]">※ 現在Supabase未接続のためローカルモードです。Supabaseの環境変数を設定するとDBから取得します。</p>
        )}
      </div>

      <div className="panel overflow-hidden">
        {users.length === 0 ? (
          <div className="p-8 text-sm text-[#7A8699]">
            まだランキング対象のユーザーがいません。予想に参加するとここに表示されます。
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="bg-[#FAFBFC] text-left text-[11px] font-extrabold tracking-wide text-[#7A8699]">
                <tr>
                  <th className="px-5 py-4">順位</th>
                  <th className="px-5 py-4">ユーザー</th>
                  <th className="px-5 py-4">レーティング</th>
                  <th className="px-5 py-4">参加回数</th>
                  <th className="px-5 py-4">平均誤差</th>
                  <th className="px-5 py-4">方向的中率</th>
                  <th className="px-5 py-4">連続参加</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id} className="border-t border-[#EDF0F4] hover:bg-[#FAFCFF]">
                    <td className="px-5 py-4">
                      <span className={`font-display text-base font-extrabold ${i === 0 ? "text-[#D89B2B]" : i < 3 ? "text-[#6B7C90]" : "text-[#9AA4B2]"}`}>
                        {i + 1}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`grid h-9 w-9 place-items-center rounded-[10px] text-xs font-extrabold ${u.isDeveloper ? "bg-[#121A2A] text-[#7CFF9B] ring-1 ring-[#2A3A52]" : "bg-[#F2F4F7] text-[#5E6D80]"}`}>
                          {u.name.slice(0, 1).toUpperCase()}
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-bold text-[#243247]">{u.name}</span>
                          {u.isDeveloper && (
                            <span className="inline-flex items-center rounded-md bg-[#121A2A] px-2 py-0.5 text-[10px] font-extrabold tracking-wide text-[#7CFF9B]">
                              DEV
                            </span>
                          )}
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 font-display text-base font-extrabold text-[#182235]">{u.rating}</td>
                    <td className="px-5 py-4 text-[#667085]">{u.participationCount}</td>
                    <td className="px-5 py-4 font-display text-[#667085]">{u.avgAbsError == null ? "-" : `${u.avgAbsError.toFixed(2)}%pt`}</td>
                    <td className="px-5 py-4 font-display text-[#667085]">{u.directionHitRate == null ? "-" : `${Math.round(u.directionHitRate * 100)}%`}</td>
                    <td className="px-5 py-4 text-[#667085]">{u.streak}週</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="panel p-5">
          <div className="text-sm font-extrabold text-[#182235]">レーティングの考え方</div>
          <p className="mt-2 text-xs leading-6 text-[#6B7285]">実績値との差（誤差）が小さいほどスコアが高く、レーティングに反映されます。</p>
        </div>
        <div className="panel p-5">
          <div className="text-sm font-extrabold text-[#182235]">加重平均への反映</div>
          <p className="mt-2 text-xs leading-6 text-[#6B7285]">レーティングと参加実績が高いユーザーほど、コンセンサスへの影響が大きくなります。</p>
        </div>
        <div className="panel p-5">
          <div className="text-sm font-extrabold text-[#182235]">継続参加</div>
          <p className="mt-2 text-xs leading-6 text-[#6B7285]">参加回数が少ないうちは重みを抑制。継続参加で信頼度が上がります。</p>
        </div>
      </div>
    </main>
  );
}
