import { Users, Clock } from "lucide-react";

const MarathonKpiCards = ({ summary }) => {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Total Runners</span>
          <Users className="h-4 w-4 text-emerald-600" />
        </div>
        <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          {summary?.totalRegistered ?? 0}
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>4.5 KM (Male)</span>
          <span className="font-semibold text-emerald-600 dark:text-emerald-400">
            {summary?.maleRemaining ?? 55} left
          </span>
        </div>
        <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          {summary?.maleRegistered ?? 0}{" "}
          <span className="text-sm font-semibold text-slate-400">
            / {summary?.maleSlotLimit ?? 55}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>1.6 KM (Female)</span>
          <span className="font-semibold text-rose-500 dark:text-rose-400">
            {summary?.femaleRemaining ?? 16} left
          </span>
        </div>
        <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          {summary?.femaleRegistered ?? 0}{" "}
          <span className="text-sm font-semibold text-slate-400">
            / {summary?.femaleSlotLimit ?? 16}
          </span>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span>Verified / Pending</span>
          <Clock className="h-4 w-4 text-amber-500" />
        </div>
        <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
          <span className="text-emerald-600 dark:text-emerald-400">
            {summary?.verifiedCount ?? 0}
          </span>{" "}
          <span className="text-sm font-semibold text-amber-500">
            / {summary?.pendingCount ?? 0} pending
          </span>
        </div>
      </div>
    </div>
  );
};

export default MarathonKpiCards;
