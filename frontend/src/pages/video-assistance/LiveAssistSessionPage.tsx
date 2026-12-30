import { useEffect, useState, useSyncExternalStore } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Camera,
  ChevronDown,
  Mic,
  MicOff,
  Video,
  VideoOff,
} from "lucide-react";
import customerCameraImage from "../../assets/images/video-assist-placeholder.jpg";
import {
  LIVE_ASSIST_MECHANICS,
  liveAssistMockStore,
} from "../../mocks/liveAssistMockData";
import { useAuth } from "../../hooks/useAuth";
import { useDocumentTitle } from "../../hooks/useDocumentTitle";

function formatTimer(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export default function LiveAssistSessionPage() {
  const { sessionId = "" } = useParams<{ sessionId: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();

  const sessions = useSyncExternalStore(
    liveAssistMockStore.subscribe,
    liveAssistMockStore.getSnapshot
  );

  const session = sessions.find((s) => s.id === sessionId);

  useDocumentTitle(session ? `Session ${session.id}` : "Live Assist Session");

  const [elapsedSeconds, setElapsedSeconds] = useState(
    session?.elapsedSeconds ?? 0
  );
  const [isMuted, setIsMuted] = useState(false);
  const [isVideoOff, setIsVideoOff] = useState(false);
  const [notes, setNotes] = useState(session?.diagnosticNotes ?? "");
  const [selectedMechanicId, setSelectedMechanicId] = useState(
    session?.assignedMechanicId ?? LIVE_ASSIST_MECHANICS[0].id
  );
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  useEffect(() => {
    if (!session || session.status !== "ACTIVE") return;
    const interval = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(interval);
  }, [session]);

  const showFeedback = (message: string) => {
    setFeedbackBanner(message);
    window.setTimeout(() => setFeedbackBanner(null), 2800);
  };

  if (!session) {
    return (
      <div className="p-8 min-h-[85vh] bg-[#F8FAFC]">
        <div className="bg-white border border-slate-200 rounded-xl p-8 max-w-lg">
          <h1 className="text-lg font-bold text-slate-900">Session not found</h1>
          <p className="text-sm text-slate-500 mt-1">
            The requested live assist session ({sessionId}) does not exist.
          </p>
          <button
            type="button"
            onClick={() => navigate("/video-assistance")}
            className="mt-4 inline-flex items-center gap-2 bg-[#1D4ED8] text-white text-sm font-medium px-4 py-2 rounded-lg cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Live Assist
          </button>
        </div>
      </div>
    );
  }

  const selectedMechanic =
    LIVE_ASSIST_MECHANICS.find((m) => m.id === selectedMechanicId) ??
    LIVE_ASSIST_MECHANICS[0];

  const handleSaveNotes = () => {
    liveAssistMockStore.saveDiagnosticNotes(session.id, notes);
    showFeedback("Diagnostic notes saved.");
  };

  const handleAssignMechanic = () => {
    liveAssistMockStore.assignMechanic(
      session.id,
      selectedMechanic.id,
      user?.name ?? "Nimali Fernando"
    );
    showFeedback(`Assigned ${selectedMechanic.name} to ${session.id}.`);
  };

  const handleCaptureSnapshot = () => {
    showFeedback("Snapshot captured and attached to session.");
  };

  const handleCreateJobCard = () => {
    liveAssistMockStore.saveDiagnosticNotes(session.id, notes);
    liveAssistMockStore.markConvertedToJobCard(session.id);
    navigate("/job-cards", {
      state: {
        fromLiveAssistSessionId: session.id,
        customerId: session.customerId,
        vehiclePlate: session.vehiclePlate,
        diagnosticNotes: notes,
      },
    });
  };

  const handleEndSession = () => {
    liveAssistMockStore.saveDiagnosticNotes(session.id, notes);
    liveAssistMockStore.endSession(session.id, elapsedSeconds);
    navigate("/video-assistance?tab=completed");
  };

  return (
    <div className="p-6 md:p-8 min-h-[85vh] bg-[#F8FAFC]">
      {/* Feedback Toast Banner */}
      {feedbackBanner && (
        <div className="mb-4 px-4 py-2.5 rounded-lg bg-[#DCFCE7] text-[#15803D] text-sm font-medium border border-green-200">
          {feedbackBanner}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* LEFT COLUMN (8 cols): Header + Video Call + Bottom Action Cards */}
        <div className="xl:col-span-8 space-y-5">
          {/* Session Title & Live Timer */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => navigate("/video-assistance?tab=active")}
                className="p-2 rounded-lg border border-slate-200 bg-white text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors cursor-pointer"
                aria-label="Back to Live Assist dashboard"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h1 className="text-2xl font-bold text-[#1E3A8A]">
                Session {session.id}
              </h1>
            </div>

            <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#ECFDF5] text-[#15803D] text-xs font-semibold">
              <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
              Live · {formatTimer(elapsedSeconds)}
            </span>
          </div>

          {/* Video Call Container */}
          <div className="bg-[#0F1B3D] rounded-2xl p-3.5 shadow-sm">
            <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden bg-[#192B5C]">
              {/* Customer Video Stream (Placeholder) */}
              <img
                src={customerCameraImage}
                alt="Customer camera feed"
                className="w-full h-full object-cover opacity-35"
              />

              {/* Customer Name Badge (Top Left) */}
              <div className="absolute top-4 left-4 bg-[#0B142E]/75 backdrop-blur-sm text-white text-xs font-medium px-3 py-1.5 rounded-md">
                {session.customerName}
              </div>

              {/* Center Placeholder Caption */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                <span className="text-slate-300/80 text-sm font-medium">
                  Customer camera
                </span>
              </div>

              {/* Local Video PiP (Bottom Right) */}
              <div className="absolute bottom-4 right-4 w-36 sm:w-44 aspect-[16/10] rounded-xl border border-white/75 bg-[#243B72] flex items-center justify-center shadow-lg">
                {isVideoOff ? (
                  <span className="text-xs text-slate-300">Camera off</span>
                ) : (
                  <span className="text-xs font-medium text-white">You</span>
                )}
              </div>
            </div>

            {/* Call Controls */}
            <div className="flex items-center justify-center gap-3.5 pt-4 pb-1">
              <button
                type="button"
                onClick={() => setIsMuted((prev) => !prev)}
                aria-label={isMuted ? "Unmute microphone" : "Mute microphone"}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isMuted
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-[#2C4278] text-white hover:bg-[#375190]"
                }`}
              >
                {isMuted ? (
                  <MicOff className="w-5 h-5" />
                ) : (
                  <Mic className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsVideoOff((prev) => !prev)}
                aria-label={isVideoOff ? "Turn camera on" : "Turn camera off"}
                className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer ${
                  isVideoOff
                    ? "bg-red-600 text-white hover:bg-red-700"
                    : "bg-[#2C4278] text-white hover:bg-[#375190]"
                }`}
              >
                {isVideoOff ? (
                  <VideoOff className="w-5 h-5" />
                ) : (
                  <Video className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={handleCaptureSnapshot}
                aria-label="Capture camera snapshot"
                className="w-11 h-11 rounded-full bg-[#2C4278] hover:bg-[#375190] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <Camera className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Bottom 2 Cards: Assign Mechanic + Session Actions */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {/* Assign Mechanic Card */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-[#1E3A8A] mb-3.5">
                  Assign mechanic
                </h2>

                <div className="relative">
                  <select
                    value={selectedMechanicId}
                    onChange={(e) => setSelectedMechanicId(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-slate-300 bg-white px-3.5 py-2.5 pr-16 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8]"
                  >
                    {LIVE_ASSIST_MECHANICS.map((mechanic) => (
                      <option key={mechanic.id} value={mechanic.id}>
                        {mechanic.name}
                      </option>
                    ))}
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center gap-1.5">
                    <span
                      className={`text-xs font-semibold ${
                        selectedMechanic.availability === "Free"
                          ? "text-emerald-600"
                          : "text-amber-600"
                      }`}
                    >
                      {selectedMechanic.availability}
                    </span>
                    <ChevronDown className="w-4 h-4 text-slate-500" />
                  </div>
                </div>

                <p className="text-xs text-slate-600 mt-3">
                  {selectedMechanic.specialty} · {selectedMechanic.jobsDone} jobs
                  done
                </p>
                <p className="text-xs text-slate-400 mt-1.5">
                  Staff assign mechanics here. Mechanics don&apos;t need to sign
                  in.
                </p>
              </div>

              <button
                type="button"
                onClick={handleAssignMechanic}
                className="mt-4 w-full bg-[#1D4ED8] hover:bg-[#1E40AF] text-white text-sm font-medium py-2.5 rounded-lg transition-colors cursor-pointer"
              >
                Assign mechanic
              </button>
            </div>

            {/* Session Actions Card */}
            <div className="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-col justify-between">
              <h2 className="text-sm font-bold text-[#1E3A8A] mb-3.5">
                Session actions
              </h2>

              <div className="space-y-3">
                <button
                  type="button"
                  onClick={handleCreateJobCard}
                  className="w-full bg-[#FDE047] hover:bg-[#FACC15] text-[#1E3A8A] text-sm font-semibold py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
                >
                  Create job card from this session
                </button>

                <button
                  type="button"
                  onClick={handleEndSession}
                  className="w-full bg-white hover:bg-red-50 text-red-600 border border-red-300 text-sm font-semibold py-2.5 px-4 rounded-lg transition-colors cursor-pointer"
                >
                  End session
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN (4 cols): Diagnostic Notes + Customer Card */}
        <div className="xl:col-span-4 space-y-5">
          {/* Diagnostic Notes Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5">
            <h2 className="text-sm font-bold text-[#1E3A8A] mb-3">
              Diagnostic notes
            </h2>

            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Enter diagnostic notes..."
              rows={10}
              className="w-full rounded-xl border border-slate-200 p-3.5 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#1D4ED8]/20 focus:border-[#1D4ED8] resize-none"
            />

            <p className="text-xs text-slate-400 mt-2">
              Saved to the vehicle history when the session ends.
            </p>

            <div className="mt-3 flex justify-end">
              <button
                type="button"
                onClick={handleSaveNotes}
                className="px-4 py-2 rounded-lg border border-[#1D4ED8] text-[#1D4ED8] hover:bg-[#EEF2FF] text-xs font-semibold transition-colors cursor-pointer"
              >
                Save notes
              </button>
            </div>
          </div>

          {/* Customer Card */}
          <div className="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#1E3A8A]">Customer</h2>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <p className="text-xs text-slate-400">Name</p>
                <p className="font-medium text-slate-800 mt-0.5">
                  {session.customerName}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-400">Phone</p>
                <p className="font-medium text-slate-800 mt-0.5">
                  {session.phone}
                </p>
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-2">Registered vehicles</p>
              <div className="flex flex-wrap gap-2">
                {session.registeredVehicles.map((vehicle) => (
                  <span
                    key={vehicle.plateNumber}
                    className="inline-block px-3 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700"
                  >
                    {vehicle.model} · {vehicle.plateNumber}
                  </span>
                ))}
              </div>
            </div>

            <div>
              <p className="text-xs text-slate-400 mb-2">
                Shared location · Lat {session.latitude.toFixed(4)}, Long{" "}
                {session.longitude.toFixed(4)}
              </p>

              {/* Schematic Map Card */}
              <div className="relative h-28 rounded-xl overflow-hidden border border-slate-200 bg-[#E6F0FA]">
                {/* Stylized road lines */}
                <svg
                  viewBox="0 0 300 120"
                  className="w-full h-full"
                  preserveAspectRatio="none"
                >
                  <rect width="300" height="120" fill="#DDEBF7" />
                  <path
                    d="M0 30 L300 70 M60 0 L120 120 M190 0 L165 120 M240 0 L285 120"
                    stroke="#FFFFFF"
                    strokeWidth="6"
                    fill="none"
                  />
                  <path
                    d="M150 0 L155 120"
                    stroke="#FDE68A"
                    strokeWidth="5"
                    fill="none"
                  />
                  <path
                    d="M210 15 L295 45 L285 110 L215 95 Z"
                    fill="#D1FAE5"
                    opacity="0.7"
                  />
                </svg>

                {/* Location Pin */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="w-7 h-7 rounded-full bg-[#1D4ED8] border-4 border-white shadow-md" />
                </div>

                {/* Address Pill */}
                <span className="absolute bottom-2.5 left-2.5 bg-white/95 text-slate-800 text-xs font-medium px-2.5 py-1 rounded-md shadow-xs">
                  {session.locationAddress}
                </span>

                <span className="absolute bottom-2 right-2.5 text-[10px] text-slate-500">
                  Schematic
                </span>
              </div>
            </div>

            <div className="pt-1">
              <Link
                to={`/customers/${session.customerId}`}
                className="text-xs font-medium text-[#1D4ED8] hover:underline"
              >
                View service history
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}