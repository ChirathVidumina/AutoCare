import { useEffect, useState } from "react";
import { customerInviteService } from "../services/operations/customerInviteService";
import type { InviteStatus } from "../types/operations";
import { apiErrorMessage } from "../utils/apiErrors";

interface LoadedStatus {
  customerId: string;
  status: InviteStatus | null;
  error: string | null;
}

/**
 * Loads a customer's app account status (M2-15). status is null while loading.
 * setStatus lets the page show the new status right after "Send invite".
 */
export default function useCustomerInvite(customerId: string | undefined) {
  const [loaded, setLoaded] = useState<LoadedStatus | null>(null);

  useEffect(() => {
    if (!customerId) return;
    let cancelled = false;
    customerInviteService
      .getStatus(customerId)
      .then((status) => {
        if (!cancelled) setLoaded({ customerId, status, error: null });
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          setLoaded({
            customerId,
            status: null,
            error: apiErrorMessage(err, "Couldn't load the app account status."),
          });
        }
      });
    return () => {
      cancelled = true; // the user opened another profile before the answer came
    };
  }, [customerId]);

  // Ignore an answer that belongs to the previous profile
  const current = loaded && loaded.customerId === customerId ? loaded : null;

  return {
    status: current?.status ?? null,
    error: current?.error ?? null,
    setStatus: (status: InviteStatus) => {
      if (customerId) setLoaded({ customerId, status, error: null });
    },
  };
}
