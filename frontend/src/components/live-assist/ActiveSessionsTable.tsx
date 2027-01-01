import type { LiveAssistSession } from "../../types/liveAssist";

interface ActiveSessionsTableProps {
  sessions: LiveAssistSession[];
  onViewSession: (sessionId: string) => void;
}

export default function ActiveSessionsTable({
  sessions,
  onViewSession,
}: ActiveSessionsTableProps) {
  if (sessions.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
        No active live assist sessions right now.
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
            <th className="py-3.5 px-4">Shared location</th>
            <th className="py-3.5 px-4">Started at</th>
            <th className="py-3.5 px-4">Assigned mechanic</th>
            <th className="py-3.5 px-4 text-right">Action</th>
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
              <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                {session.locationLabel} ({session.latitude.toFixed(2)},{" "}
                {session.longitude.toFixed(2)})
              </td>
              <td className="py-4 px-4 text-slate-700 whitespace-nowrap">
                {session.startedAt ?? "—"}
              </td>
              <td className="py-4 px-4 text-slate-600 text-xs max-w-[190px]">
                {session.assignedByText ?? session.assignedMechanicName ?? "Unassigned"}
              </td>
              <td className="py-4 px-4 text-right whitespace-nowrap">
                <button
                  type="button"
                  onClick={() => onViewSession(session.id)}
                  className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-medium px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  View session
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}