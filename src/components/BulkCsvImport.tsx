"use client";

import { useActionState } from "react";
import { importPredictionsCsvAction, type CsvImportResult } from "@/app/me/actions";

const initial: CsvImportResult = { ok: false, message: "", imported: 0, skipped: 0, errors: [] };

export function BulkCsvImport() {
  const [state, action, pending] = useActionState(importPredictionsCsvAction, initial);

  return (
    <div className="panel p-6">
      <h2 className="text-base font-extrabold text-[#182235]">CSVで一括登録</h2>
      <p className="mt-2 text-xs leading-6 text-[#6B7285]">
        現在受付中のラウンドに対して、予想をまとめて登録できます（提出済みペアはスキップされます）。
      </p>

      <div className="mt-4 rounded-xl bg-[#F7F9FB] p-4 ring-1 ring-[#EAEDEF]">
        <div className="text-[11px] font-bold text-[#667085]">CSV形式（ヘッダーあり/なし両対応）</div>
        <pre className="mt-2 overflow-x-auto text-[11px] leading-5 text-[#475467]">{`pair,predicted_rate_pct
USDJPY,+0.80
EURUSD,-0.35
GBPJPY,1.20`}</pre>
      </div>

      <form action={action} className="mt-4 space-y-3">
        <input
          type="file"
          name="file"
          accept=".csv,text/csv"
          className="block w-full text-sm text-[#475467] file:mr-3 file:rounded-lg file:border file:border-[#D5DCE7] file:bg-white file:px-3 file:py-2 file:text-xs file:font-bold file:text-[#344054] hover:file:bg-[#F8FAFC]"
        />
        <button
          type="submit"
          disabled={pending}
          className="h-11 rounded-xl bg-[#121A2A] px-5 text-sm font-bold text-white hover:bg-[#1C2940] disabled:opacity-60"
        >
          {pending ? "取り込み中..." : "CSVを取り込む"}
        </button>
      </form>

      {state.message && (
        <div className={`mt-4 rounded-xl px-4 py-3 text-xs ${state.ok ? "bg-[#F3FAF6] text-[#1E7A4C] ring-1 ring-[#D7EBDD]" : "bg-[#FFF7F7] text-[#C04B4B] ring-1 ring-[#F2DADA]"}`}>
          <div className="font-bold">{state.message}</div>
          {state.errors.length > 0 && (
            <ul className="mt-2 list-disc space-y-1 pl-4">
              {state.errors.map((e, i) => <li key={i}>{e}</li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
