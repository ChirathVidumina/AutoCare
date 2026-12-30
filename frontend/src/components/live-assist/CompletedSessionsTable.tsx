import type { LiveAssistSession } from "../../types/liveAssist";

interface CompletedSessionsTableProps {
  sessions: LiveAssistSession[];
}

export default function CompletedSessionsTable({
  sessions,
}: CompletedSessionsTableProps) {
  if (sessions.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
        No completed live assist sessions recorded today.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto bg-white border border-slate-200/80 rounded-xl">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-[#EEF2F7] text-[#1E293B] text-xs font-semibold">
            <th className="py-3.5 px-4">Session</th>
            <th className="py-3.5 px-4">Customer</th>
            <th className="py-3.5 px-4">Phone</th>
            <th className="py-3.5 px-4">Vehicle</th>
            <th className="py-3.5 px-4">Started at</th>
            <th className="py-3.5 px-4">Ended at</th>
            <th className="py-3.5 px-4">Duration</th>
            <th className="py-3.5 px-4">Assigned mechanic</th>
            <th className="py-3.5 px-4">Converted to job card</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 text-sm">
          {sessions.map((session) => (
            <tr
              key={session.id}
              className="hover:bg-slate-50/70 transition-colors"
            >
              <td className="py-4 px-4 font-medium text-slate-800 whitespace-nowrap">
                {session.id}
              </td>
              <td className="py-4 px-4 text-slate-800 whitespace-nowrap">
                {session.customerName}
              </td>
              <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                {session.phone}
              </td>
              <td className="py-4 px-4 whitespace-nowrap">
                <div className="font-medium text-slate-800">
                  {session.vehiclePlate}
                </div>
                <div className="text-xs text-slate-500">
                  {session.vehicleModel}
                </div>
              </td>
              <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                {session.startedAt ?? "—"}
              </td>
              <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                {session.endedAt ?? "—"}
              </td>
              <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                {session.duration ?? "—"}
              </td>
              <td className="py-4 px-4 text-slate-600 whitespace-nowrap">
                {session.assignedMechanicName ?? "—"}
              </td>
              <td className="py-4 px-4 text-slate-800 whitespace-nowrap">
                {session.convertedToJobCard ? "Yes" : "No"}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}