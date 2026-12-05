"use client";

export function PrintReportButton() {
  return <button type="button" onClick={() => window.print()} className="rounded-lg border border-purple-200 bg-white px-4 py-2 text-xs font-semibold text-purple-800 hover:bg-purple-50">Print / Save PDF</button>;
}
