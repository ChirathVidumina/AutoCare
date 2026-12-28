import { Link } from "react-router-dom";
import { ArrowLeft, Mail, Pencil, Plus, Printer } from "lucide-react";
import type { Customer, InviteState } from "../../types/operations";
import { formatDate, fullName, initials } from "../../utils/formatters";
import Badge, { badgeToneFor } from "../ui/Badge";

export interface ProfileHeaderProps {
  customer: Customer;
  onEditProfile: () => void;
  onNewJobCard: () => void;
  onPrint: () => void;
  /** Walk-ins only (M2-15). null while loading: no invite button yet. */
  inviteState?: InviteState | null;
  onInvite?: () => void;
}

export default function ProfileHeader({
  customer,
  onEditProfile,
  onNewJobCard,
  onPrint,
  inviteState = null,
  onInvite,
}: ProfileHeaderProps) {
  const name = fullName(customer.firstName, customer.lastName);
  const isRegistered = customer.type === "Registered";
  const dateLabel = isRegistered ? "Registered on" : "Added on";
  const inviteSent = inviteState === "INVITED" || inviteState === "EXPIRED";
  const showInvite = !isRegistered && onInvite && (inviteState === "NONE" || inviteSent);

  return (
    <div>
      <Link
        to="/customers"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1d4ed8] hover:underline print:hidden"
      >
        <ArrowLeft size={16} aria-hidden="true" />
        Back to Customers
      </Link>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1e3a8a] text-lg font-bold text-white">
            {initials(name)}
          </span>

          <div>
            <h1 className="text-xl font-semibold text-[#111827]">{name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-[#566174]">
              <span className="font-medium text-[#111827]">{customer.id}</span>
              <Badge tone={badgeToneFor(customer.type)} dot>
                {customer.type}
              </Badge>
              {inviteState === "INVITED" && (
                <Badge tone="amber" dot>
                  Invited
                </Badge>
              )}
              {isRegistered && customer.accountActive && (
                <Badge tone="green" dot>
                  Account active
                </Badge>
              )}
              <span>
                {dateLabel} {formatDate(customer.audit.createdAt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 print:hidden">
          {showInvite && (
            <button
              type="button"
              onClick={onInvite}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#1e3a8a] hover:bg-slate-50"
            >
              <Mail size={16} aria-hidden="true" />
              {inviteSent ? "Resend invite" : "Invite to app"}
            </button>
          )}
          <button
            type="button"
            onClick={onPrint}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-slate-50"
          >
            <Printer size={16} aria-hidden="true" />
            Print Summary
          </button>
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-[#111827] hover:bg-slate-50"
          >
            <Pencil size={15} aria-hidden="true" />
            Edit Profile
          </button>
          <button
            type="button"
            onClick={onNewJobCard}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white hover:bg-[#172e6e]"
          >
            <Plus size={16} aria-hidden="true" />
            New Job Card
          </button>
        </div>
      </div>
    </div>
  );
}