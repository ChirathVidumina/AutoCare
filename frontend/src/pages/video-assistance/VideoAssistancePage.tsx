import { useState, useSyncExternalStore } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Clock, Video } from "lucide-react";
import { liveAssistMockStore } from "../../mocks/liveAssistMockData";
import type { LiveAssistTab } from "../../types/liveAssist";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";
import WaitingSessionsTable from "../../components/live-assist/WaitingSessionsTable";
import ActiveSessionsTable from "../../components/live-assist/ActiveSessionsTable";
import CompletedSessionsTable from "../../components/live-assist/CompletedSessionsTable";

function parseInitialTab(value: string | null): LiveAssistTab {
  if (value === "active" || value === "completed") return value;
  return "waiting";
}

export default function VideoAssistancePage() {
  useDocumentTitle("Live Assist");

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();

  const [activeTab, setActiveTab] = useState<LiveAssistTab>(() =>
    parseInitialTab(searchParams.get("tab"))
  );
  const [isAvailable, setIsAvailable] = useState(true);

  const sessions = useSyncExternalStore(
    liveAssistMockStore.subscribe,
    liveAssistMockStore.getSnapshot
  );

  const waitingSessions = sessions.filter((s) => s.status === "WAITING");
  const activeSessions = sessions.filter((s) => s.status === "ACTIVE");
  const completedSessions = sessions.filter((s) => s.status === "COMPLETED");
  const convertedCount = sessions.filter((s) => s.convertedToJobCard).length;

  const todayLabel = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    timeZone: "Asia/Colombo",
  });

  const handleTabChange = (tab: LiveAssistTab) => {
    setActiveTab(tab);
    setSearchParams(tab === "waiting" ? {} : { tab });
  };

  const handleAcceptCall = (sessionId: string) => {
    liveAssistMockStore.acceptSession(sessionId);
    navigate(`/video-assistance/${sessionId}`);
  };

  const handleViewSession = (sessionId: string) => {
    navigate(`/video-assistance/${sessionId}`);
  };

  return (
    <div className="p-6 md:p-8 min-h-[85vh] bg-[#F8FAFC]">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-[#1D4ED8] tracking-tight">
            Live Assist
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Answer roadside video requests from customers
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#EEF2FF] text-[#1D4ED8] text-xs font-medium">
            <Clock className="w-3.5 h-3.5" />
            {todayLabel}
          </span>

          <button
            type="button"
            onClick={() => setIsAvailable((prev) => !prev)}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
              isAvailable
                ? "bg-[#DCFCE7] text-[#15803D]"
                : "bg-slate-200 text-slate-600"
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            {isAvailable ? "Available for calls" : "Unavailable"}
          </button>

          <span className="text-sm font-medium text-slate-700">
            {user?.name ?? "Nimali Fernando"}
          </span>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-7">
        <div className="bg-white border border-slate-200/80 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Waiting</p>
          <p className="text-2xl font-bold text-orange-600 mt-1.5">
            {waitingSessions.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Active sessions</p>
          <p className="text-2xl font-bold text-[#1D4ED8] mt-1.5">
            {activeSessions.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">Completed today</p>
          <p className="text-2xl font-bold text-[#1D4ED8] mt-1.5">
            {completedSessions.length}
          </p>
        </div>

        <div className="bg-white border border-slate-200/80 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500">
            Converted to job cards
          </p>
          <p className="text-2xl font-bold text-[#1D4ED8] mt-1.5">
            {convertedCount}
          </p>
        </div>
      </div>

      {/* 3 Navigation Tabs */}
      <div className="flex items-center gap-6 border-b border-slate-200 mb-6">
        <button
          type="button"
          onClick={() => handleTabChange("waiting")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px cursor-pointer ${
            activeTab === "waiting"
              ? "text-[#1D4ED8] border-[#1D4ED8]"
              : "text-slate-500 border-transparent hover:text-slate-800"
          }`}
        >
          Waiting ({waitingSessions.length})
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("active")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px cursor-pointer ${
            activeTab === "active"
              ? "text-[#1D4ED8] border-[#1D4ED8]"
              : "text-slate-500 border-transparent hover:text-slate-800"
          }`}
        >
          Active ({activeSessions.length})
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("completed")}
          className={`pb-3 text-sm font-medium transition-colors border-b-2 -mb-px cursor-pointer ${
            activeTab === "completed"
              ? "text-[#1D4ED8] border-[#1D4ED8]"
              : "text-slate-500 border-transparent hover:text-slate-800"
          }`}
        >
          Completed
        </button>
      </div>

      {/* Active Tab Content */}
      {activeTab === "waiting" && (
        <WaitingSessionsTable
          sessions={waitingSessions}
          onAccept={handleAcceptCall}
        />
      )}

      {activeTab === "active" && (
        <ActiveSessionsTable
          sessions={activeSessions}
          onViewSession={handleViewSession}
        />
      )}

      {activeTab === "completed" && (
        <CompletedSessionsTable sessions={completedSessions} />
      )}
    </div>
  );
}