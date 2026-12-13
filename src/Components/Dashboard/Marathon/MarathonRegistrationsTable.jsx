import {
  CheckCircle2,
  XCircle,
  Trash2,
  Mail,
  Lock,
  Unlock,
} from "lucide-react";
import Pagination from "../../shared/Pagination";
import { formatDonorDate } from "../../../utils/formatDonorDate";

const STATUS_BADGES = {
  verified:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  pending:
    "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  rejected: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

const MarathonRegistrationsTable = ({
  isLoading,
  registrations,
  page,
  limit,
  totalPages,
  onPageChange,
  isSuperAdmin,
  canManageSettings,
  isFormOpen,
  togglingStatus,
  onStatusChange,
  onToggleRegistration,
  onOpenEmailModal,
  onDelete,
}) => {
  return (
    <>
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-card dark:border-slate-800 dark:!bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Runner</th>
                <th className="px-4 py-3">Category &amp; Gender</th>
                <th className="px-4 py-3">T-Shirt</th>
                <th className="px-4 py-3">Institute</th>
                <th className="px-4 py-3">Payment &amp; TrxID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="9" className="py-10 text-center text-slate-400">
                    Loading marathon registrations...
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-10 text-center text-slate-400">
                    No marathon registrations found.
                  </td>
                </tr>
              ) : (
                registrations.map((reg, idx) => {
                  const dateInfo = formatDonorDate(reg);
                  return (
                    <tr
                      key={reg._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 text-slate-400">
                        {(page - 1) * limit + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {reg.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {reg.mobileNumber} • {reg.email}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {reg.presentAddress}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {reg.category}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {reg.gender === "Male"
                            ? "Male (5 KM)"
                            : "Female (2 KM)"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex min-w-[2rem] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {reg.tShirtSize || "—"}
                        </span>
                      </td>
                      <td
                        className="max-w-[200px] truncate px-4 py-3 text-slate-600 dark:text-slate-300"
                        title={reg.institutionOrOccupation}
                      >
                        {reg.institutionOrOccupation}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800 dark:text-slate-100">
                          {reg.paymentMethod} ({reg.amount}৳)
                        </div>
                        <div className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          TrxID: {reg.transactionId}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          From: {reg.senderMobileNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            STATUS_BADGES[reg.paymentStatus] ||
                            STATUS_BADGES.pending
                          }`}
                        >
                          {reg.paymentStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-500">
                        {dateInfo.full}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {reg.paymentStatus !== "verified" && (
                            <button
                              type="button"
                              onClick={() => onStatusChange(reg, "verified")}
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                              title="Verify Payment"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          {reg.paymentStatus !== "rejected" && (
                            <button
                              type="button"
                              onClick={() => onStatusChange(reg, "rejected")}
                              className="rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300"
                              title="Reject Payment"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                          {isSuperAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={onToggleRegistration}
                                disabled={togglingStatus}
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                  isFormOpen
                                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                                }`}
                                title="Manually open or close the marathon registration form"
                              >
                                {isFormOpen ? (
                                  <>
                                    <Lock className="h-4 w-4" />
                                    <span>
                                      {togglingStatus
                                        ? "Updating..."
                                        : "Close Form"}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="h-4 w-4" />
                                    <span>
                                      {togglingStatus
                                        ? "Updating..."
                                        : "Open Form"}
                                    </span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={onOpenEmailModal}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                              >
                                <Mail className="h-4 w-4" />
                                <span>Send Email</span>
                              </button>
                            </>
                          )}

                          {canManageSettings && (
                            <button
                              type="button"
                              onClick={() => onDelete(reg)}
                              className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400"
                              title="Delete Registration"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={onPageChange} />
    </>
  );
};

export default MarathonRegistrationsTable;
