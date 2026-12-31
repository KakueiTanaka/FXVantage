"use client";

import { useActionState, useState } from "react";
import { submitPredictionAction, type SubmitState } from "@/app/rounds/[id]/actions";

const initial: SubmitState = { ok: false, message: "" };

function clampRate(n: number) {
  return Math.round(Math.min(20, Math.max(-20, n)) * 100) / 100;
}

export function PredictionForm({
  roundId,
  initialValue,
  disabled,
}: {
  roundId: string;
  initialValue?: number | null;
  disabled?: boolean;
}) {
  const [state, action, pending] = useActionState(submitPredictionAction, initial);
  const alreadySubmitted = initialValue != null;
  const locked = disabled || alreadySubmitted;
  const [value, setValue] = useState<string>(initialValue != null ? initialValue.toFixed(2) : "");

  const adjust = (delta: number) => {
    if (locked || pending) return;
    const current = parseFloat(value);
    const base = Number.isFinite(current) ? current : 0;
    setValue(clampRate(base + delta).toFixed(2));
  };

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="roundId" value={roundId} />
      <div>
        <div className="mb-2 flex items-center justify-between gap-3">
          <label htmlFor="predictedRatePct" className="text-sm font-extrabold text-[#1A273A]">
            2週間後の騰落率
          </label>
          <span className="text-xs text-[#7A8699]">-20.00% 〜 +20.00%</span>
        </div>

        <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_180px]">
          <div className="flex items-stretch gap-2">
            <button
              type="button"
              onClick={() => adjust(-0.1)}
              disabled={locked || pending}
              aria-label="0.1%減らす"
              className="flex h-16 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#F2D6D6] bg-[#FFF7F7] text-2xl font-bold text-[#D45C5C] hover:bg-[#FDEEEE] active:bg-[#FBE3E3] disabled:cursor-not-allowed disabled:opacity-50"
            >
              −
            </button>

            <div className="relative min-w-0 flex-1">
              <input
                id="predictedRatePct"
                name="predictedRatePct"
                type="number"
                step="0.01"
                min="-20"
                max="20"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder="+0.00"
                required
                disabled={locked || pending}
                className="h-16 w-full rounded-2xl border border-[#D5DCE7] bg-white px-5 pr-14 font-display text-[34px] font-extrabold tracking-[-0.02em] text-[#121A2A] outline-none focus:border-[#8AA8F8] focus:ring-4 focus:ring-[rgba(91,140,255,.1)] disabled:bg-[#F5F7FA] disabled:text-[#5E6D80]"
              />
              <span className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 font-display text-[22px] font-bold text-[#8A96A8]">%</span>
            </div>

            <button
              type="button"
              onClick={() => adjust(0.1)}
              disabled={locked || pending}
              aria-label="0.1%増やす"
              className="flex h-16 w-14 shrink-0 items-center justify-center rounded-2xl border border-[#CFE8D8] bg-[#F3FBF6] text-2xl font-bold text-[#1E9A57] hover:bg-[#EAF7EF] active:bg-[#DFF1E7] disabled:cursor-not-allowed disabled:opacity-50"
            >
              +
            </button>
          </div>

          <button
            type="submit"
            disabled={locked || pending}
            className="h-16 rounded-2xl bg-[#121A2A] px-6 text-[15px] font-extrabold text-white hover:bg-[#1C2940] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {pending ? "提出中..." : alreadySubmitted ? "提出済み（修正不可）" : "この内容で確定"}
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs leading-6 text-[#7A8699]">
          {alreadySubmitted
            ? "このペアは提出済みです。提出後の修正はできません（他ユーザーの予想がアンロックされるため）。"
            : "±ボタンで0.1%ずつ調整できます。提出後にみんなの予想が見られます（提出後の修正は不可）。"}
        </p>
        {state.message && (
          <p className={`text-xs font-semibold ${state.ok ? "text-[#179456]" : "text-[#D75C5C]"}`}>
            {state.message}
          </p>
        )}
      </div>
    </form>
  );
}
