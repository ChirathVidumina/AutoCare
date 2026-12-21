import { Link } from "react-router-dom";
import { Banknote, Calendar, ClipboardCheck, Receipt } from "lucide-react";
import { formatDate, formatLKR } from "../../utils/formatters";
import StatCard from "../ui/StatCard";

export interface ProfileStatsProps {
  totalSpend: number;
  totalVisits: number;
  lastVisit: string | null;
  outstandingBalance: number;
}

export default function ProfileStats({
  totalSpend,
  totalVisits,
  lastVisit,
  outstandingBalance,
}: ProfileStatsProps) {
  const hasOutstanding = outstandingBalance > 0;

  return (
    <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Total Spend"
        value={formatLKR(totalSpend)}
        icon={<Banknote size={20} />}
      />
      <StatCard
        label="Total Visits"
        value={totalVisits.toLocaleString()}
        icon={<ClipboardCheck size={20} />}
      />
      <StatCard
        label="Last Visit"
        value={lastVisit ? formatDate(lastVisit) : "No visits yet"}
        icon={<Calendar size={20} />}
      />
      <StatCard
        label="Outstanding Balance"
        value={formatLKR(outstandingBalance)}
        valueClassName={hasOutstanding ? "text-red-700" : "text-[#111827]"}
        icon={<Receipt size={20} />}
        footer={
          hasOutstanding ? (
            <Link
              to="/billing"
              className="text-xs font-medium text-[#1d4ed8] underline print:hidden"
            >
              View invoices
            </Link>
          ) : undefined
        }
      />
    </div>
  );
}