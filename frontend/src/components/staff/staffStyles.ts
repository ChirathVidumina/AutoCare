export const primaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg bg-[#1e3a8a] px-6 py-3 text-sm font-semibold text-white hover:bg-[#172e6e] disabled:cursor-not-allowed disabled:bg-slate-300";

export const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-lg border border-[#d1d5db] bg-white px-6 py-3 text-sm font-semibold text-[#111827] hover:bg-slate-50";

export function staffInputClass(hasError = false): string {
  return `w-full rounded-lg border bg-[#edeff6] px-4 py-3 text-sm text-[#111827] outline-none placeholder:text-slate-500 focus:bg-white focus:ring-2 disabled:cursor-not-allowed disabled:bg-white disabled:text-[#111827] disabled:opacity-100 ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-[#c5cce3] focus:border-[#1e3a8a] focus:ring-blue-100"
  }`;
}
