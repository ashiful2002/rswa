import {
  Flag,
  Settings,
  FileDown,
  RefreshCw,
  Mail,
  Lock,
  Unlock,
  UserCheck,
} from "lucide-react";

const MarathonDashboardHeader = ({
  isLoading,
  exportingPDF,
  isSuperAdmin,
  canManageSettings,
  isFormOpen,
  isAdvisorsOnly,
  togglingStatus,
  onRefresh,
  onExportPDF,
  onToggleRegistration,
  onToggleAdvisorsOnly,
  onOpenEmailModal,
  onOpenSettingsModal,
}) => {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div>
        <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-white">
          <Flag className="h-6 w-6 text-emerald-600" />
          <span>Victory Day Mini Marathon 2026</span>
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Verify TrxID payments, manage race categories, and upgrade
          Male/Female slot limits.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onRefresh}
          className="rounded-xl border border-slate-200 bg-card p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-300 dark:hover:!bg-slate-800"
          title="Refresh"
        >
          <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
        </button>

        <button
          type="button"
          onClick={onExportPDF}
          disabled={exportingPDF}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-card px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
        >
          <FileDown className="h-4 w-4 text-emerald-600" />
          <span>{exportingPDF ? "Exporting..." : "Export PDF"}</span>
        </button>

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
                  <span>{togglingStatus ? "Updating..." : "Close Form"}</span>
                </>
              ) : (
                <>
                  <Unlock className="h-4 w-4" />
                  <span>{togglingStatus ? "Updating..." : "Open Form"}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onToggleAdvisorsOnly}
              disabled={togglingStatus}
              className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                isAdvisorsOnly
                  ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/50 dark:text-amber-300 dark:hover:bg-amber-900/60"
                  : "border-slate-200 bg-card text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
              }`}
              title="Toggle Advisors Only registration mode"
            >
              <UserCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>{isAdvisorsOnly ? "Advisors Only (Active)" : "Advisors Only"}</span>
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
            onClick={onOpenSettingsModal}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Settings className="h-4 w-4" />
            <span>Slot &amp; Payment Settings</span>
          </button>
        )}
      </div>
    </div>
  );
};

export default MarathonDashboardHeader;
