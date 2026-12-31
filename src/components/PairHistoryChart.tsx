"use client";

import { useState } from "react";

type Point = {
  label: string;
  actual: number | null;
  avg: number | null;
  weightedAvg: number | null;
  mine: number | null;
};

function fmt(n: number | null) {
  if (n == null) return "-";
  return `${n > 0 ? "+" : ""}${n.toFixed(2)}%`;
}

export function PairHistoryChart({ points, pairLabel }: { points: Point[]; pairLabel: string }) {
  const [mode, setMode] = useState<"all" | "mine">("all");

  const values: number[] = [];
  for (const p of points) {
    if (p.actual != null) values.push(p.actual);
    if (mode === "all") {
      if (p.avg != null) values.push(p.avg);
      if (p.weightedAvg != null) values.push(p.weightedAvg);
    } else {
      if (p.mine != null) values.push(p.mine);
    }
  }
  if (values.length === 0) values.push(-1, 1);
  const minV = Math.min(...values, -0.5);
  const maxV = Math.max(...values, 0.5);
  const pad = Math.max((maxV - minV) * 0.2, 0.2);
  const yMin = minV - pad;
  const yMax = maxV + pad;

  const W = 760;
  const H = 320;
  const m = { l: 52, r: 20, t: 20, b: 36 };
  const iw = W - m.l - m.r;
  const ih = H - m.t - m.b;
  const x = (i: number) => m.l + (points.length <= 1 ? iw / 2 : (i / (points.length - 1)) * iw);
  const y = (v: number) => m.t + ((yMax - v) / (yMax - yMin || 1)) * ih;
  const zeroY = y(0);

  const makePath = (key: "actual" | "avg" | "weightedAvg" | "mine") => {
    let d = "";
    points.forEach((p, i) => {
      const v = p[key];
      if (v == null) return;
      d += `${d ? " L" : "M"} ${x(i).toFixed(1)} ${y(v).toFixed(1)}`;
    });
    return d;
  };

  const ticks = 4;
  const yTicks = Array.from({ length: ticks + 1 }, (_, i) => yMin + ((yMax - yMin) * i) / ticks);

  return (
    <div className="panel p-6 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="text-lg font-extrabold text-[#182235]">{pairLabel} の予想 vs 実績</h2>
          <p className="mt-1 text-sm text-[#6B7285]">各ラウンドの実績騰落率と、みんなの予想（平均）を比較します。</p>
        </div>
        <div className="inline-flex rounded-xl bg-[#F4F6F8] p-1">
          <button
            type="button"
            onClick={() => setMode("all")}
            className={`rounded-lg px-3 py-2 text-xs font-bold ${mode === "all" ? "bg-white text-[#182235] shadow-sm" : "text-[#667085]"}`}
          >
            みんな
          </button>
          <button
            type="button"
            onClick={() => setMode("mine")}
            className={`rounded-lg px-3 py-2 text-xs font-bold ${mode === "mine" ? "bg-white text-[#182235] shadow-sm" : "text-[#667085]"}`}
          >
            自分のみ
          </button>
        </div>
      </div>

      {points.length === 0 ? (
        <div className="mt-6 rounded-2xl border border-dashed border-[#D7DFE9] bg-[#FAFBFC] p-8 text-center text-sm text-[#7A8699]">
          まだ確定済みラウンドがないため、グラフは表示できません。ラウンド確定後にここへ推移が表示されます。
        </div>
      ) : (
        <>
          <div className="mt-5 overflow-x-auto">
            <svg viewBox={`0 0 ${W} ${H}`} className="min-w-[640px] w-full">
              {/* grid */}
              {yTicks.map((t, i) => (
                <g key={i}>
                  <line x1={m.l} x2={W - m.r} y1={y(t)} y2={y(t)} stroke="#EDF0F4" strokeWidth="1" />
                  <text x={m.l - 8} y={y(t) + 4} textAnchor="end" fontSize="11" fill="#8A96A8">
                    {t.toFixed(2)}%
                  </text>
                </g>
              ))}
              {/* zero line */}
              <line x1={m.l} x2={W - m.r} y1={zeroY} y2={zeroY} stroke="#C9D4E2" strokeWidth="1" strokeDasharray="4 4" />

              {/* lines */}
              {mode === "all" && (
                <>
                  <path d={makePath("avg")} fill="none" stroke="#A7B8D8" strokeWidth="2" strokeDasharray="5 4" />
                  <path d={makePath("weightedAvg")} fill="none" stroke="#59A3FF" strokeWidth="2.5" />
                </>
              )}
              {mode === "mine" && <path d={makePath("mine")} fill="none" stroke="#7C9CFF" strokeWidth="2.5" />}
              <path d={makePath("actual")} fill="none" stroke="#179456" strokeWidth="3" />

              {/* points */}
              {points.map((p, i) => (
                <g key={i}>
                  {mode === "all" && p.avg != null && <circle cx={x(i)} cy={y(p.avg)} r="3" fill="#A7B8D8" />}
                  {mode === "all" && p.weightedAvg != null && <circle cx={x(i)} cy={y(p.weightedAvg)} r="3.5" fill="#59A3FF" />}
                  {mode === "mine" && p.mine != null && <circle cx={x(i)} cy={y(p.mine)} r="4" fill="#7C9CFF" />}
                  {p.actual != null && <circle cx={x(i)} cy={y(p.actual)} r="4.5" fill="#179456" stroke="#fff" strokeWidth="2" />}
                  <text x={x(i)} y={H - 8} textAnchor="middle" fontSize="11" fill="#7A8699">
                    {p.label}
                  </text>
                </g>
              ))}
            </svg>
          </div>

          <div className="mt-4 flex flex-wrap gap-4 text-xs font-semibold text-[#667085]">
            <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-5 rounded bg-[#179456]" />実績</span>
            {mode === "all" ? (
              <>
                <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-5 rounded bg-[#59A3FF]" />加重平均予想</span>
                <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-5 rounded bg-[#A7B8D8]" />単純平均予想</span>
              </>
            ) : (
              <span className="inline-flex items-center gap-2"><i className="inline-block h-2.5 w-5 rounded bg-[#7C9CFF]" />自分の予想</span>
            )}
          </div>

          <div className="mt-5 overflow-x-auto">
            <table className="min-w-full text-xs">
              <thead className="text-left text-[#7A8699]">
                <tr className="border-b border-[#EDF0F4]">
                  <th className="py-2 pr-4 font-bold">ラウンド</th>
                  <th className="py-2 pr-4 font-bold">実績</th>
                  <th className="py-2 pr-4 font-bold">加重平均</th>
                  <th className="py-2 pr-4 font-bold">単純平均</th>
                  <th className="py-2 pr-4 font-bold">自分</th>
                </tr>
              </thead>
              <tbody>
                {points.map((p, i) => (
                  <tr key={i} className="border-b border-[#F3F5F7]">
                    <td className="py-2 pr-4 text-[#475467]">{p.label}</td>
                    <td className="py-2 pr-4 font-display font-bold text-[#179456]">{fmt(p.actual)}</td>
                    <td className="py-2 pr-4 font-display text-[#475467]">{fmt(p.weightedAvg)}</td>
                    <td className="py-2 pr-4 font-display text-[#475467]">{fmt(p.avg)}</td>
                    <td className="py-2 pr-4 font-display text-[#475467]">{fmt(p.mine)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
