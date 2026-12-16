import { Loader2 } from "lucide-react";

/**
 * Compact Global Dashboard Loader
 * Keeps the dashboard sidebar and layout intact while route chunks or auth/role checks load.
 */
const DashboardSkeleton = () => {
  return (
    <div
      className="flex min-h-[240px] w-full items-center justify-center p-6"
      role="status"
      aria-live="polite"
    >
      <div className="inline-flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white px-4 py-2.5 text-xs font-semibold text-slate-600 shadow-xs dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-300">
        <Loader2 className="h-4 w-4 animate-spin text-emerald-600 dark:text-emerald-400" />
        <span>Loading...</span>
      </div>
    </div>
  );
};

export default DashboardSkeleton;
