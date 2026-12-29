/** Form styles shared by the catalogue dialogs; same look as ItemFormModal. */

export const sectionTitle = "text-base font-semibold text-[#5d70ab]";

export const primaryButton =
  "inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-6 py-3 text-sm font-bold text-white hover:bg-[#172e6e]";

export const cancelButton =
  "rounded-[5px] bg-[#facc15] px-8 py-3 text-sm font-bold text-white hover:bg-yellow-500";

export function inputClass(hasError?: boolean) {
  return `w-full rounded-lg border bg-[#edeff6] px-4 py-3 text-sm text-[#111827] outline-none placeholder:text-slate-500 focus:bg-white focus:ring-2 disabled:cursor-not-allowed disabled:text-slate-600 ${
    hasError
      ? "border-red-500 focus:border-red-500 focus:ring-red-100"
      : "border-[#d6dbea] focus:border-[#1e3a8a] focus:ring-blue-100"
  }`;
}
