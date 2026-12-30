import type { LiveAssistSession } from "../../types/liveAssist";

interface WaitingSessionsTableProps {
  sessions: LiveAssistSession[];
  onAccept: (sessionId: string) => void;
}

export default function WaitingSessionsTable({
  sessions,
  onAccept,
}: WaitingSessionsTableProps) {
  if (sessions.length === 0) {
    return (
      <div className="bg-white border border-slate-200 rounded-xl p-10 text-center text-slate-500 text-sm">
        No customers are currently waiting for live video assistance.
      </div>
    );
  }

  return (
    <div>
      <div className="overflow-x-auto bg-white border border-slate-200/80 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[#EEF2F7] text-[#1E293B] text-xs font-semibold">
              <th className="py-3.5 px-4">Session</th>
              <th className="py-3.5 px-4">Customer</th>
              <th className="py-3.5 px-4">Phone</th>
              <th className="py-3.5 px-4">Vehicle</th>
              <th className="py-3.5 px-4">Shared location</th>
              <th className="py-3.5 px-4">Requested at</th>
              <th className="py-3.5 px-4">Waiting</th>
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
                  {session.requestedAt}
                </td>
                <td className="py-4 px-4 whitespace-nowrap">
                  <span
                    className={
                      session.waitingMinutes >= 4
                        ? "font-medium text-orange-600"
                        : "text-slate-700"
                    }
                  >
                    {session.waitingMinutes} min
                  </span>
                </td>
                <td className="py-4 px-4 text-right whitespace-nowrap">
                  <button
                    type="button"
                    onClick={() => onAccept(session.id)}
                    className="bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-xs font-medium px-5 py-2 rounded-lg transition-colors cursor-pointer"
                  >
                    Accept
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-xs text-slate-500">
        New requests appear here instantly. The oldest request is listed first.
      </p>
    </div>
  );
}