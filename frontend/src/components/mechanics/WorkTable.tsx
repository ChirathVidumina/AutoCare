import type { ReactNode } from "react";

export interface WorkTableProps {
  /** Describes the table for screen readers. */
  label: string;
  headings: string[];
  rows: { key: string; cells: ReactNode[] }[];
  emptyText: string;
}

/** Table on the mechanic profile; the first column is the job reference. */
export default function WorkTable({ label, headings, rows, emptyText }: WorkTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-300 bg-white">
      <table aria-label={label} className="w-full min-w-[820px] text-left text-sm text-[#111827]">
        <thead className="text-[#6b7280]">
          <tr>
            {headings.map((heading) => (
              <th key={heading} scope="col" className="px-4 py-4 font-semibold">
                {heading}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.key} className="border-t border-slate-200">
              {row.cells.map((cell, index) => (
                <td
                  key={headings[index]}
                  className={`px-4 py-4 ${index === 0 ? "whitespace-nowrap font-semibold" : ""}`}
                >
                  {cell}
                </td>
              ))}
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td
                colSpan={headings.length}
                className="border-t border-slate-200 px-4 py-8 text-center text-[#6b7280]"
              >
                {emptyText}
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
