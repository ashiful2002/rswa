import { Search, ArrowUpDown } from "lucide-react";

const MarathonFiltersBar = ({
  genderFilter,
  onGenderChange,
  categoryFilter,
  onCategoryChange,
  statusFilter,
  onStatusChange,
  sortOrder,
  onToggleSortOrder,
  search,
  onSearchChange,
}) => {
  return (
    <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <select
          value={genderFilter}
          onChange={(e) => onGenderChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
        >
          <option value="all">All Genders</option>
          <option value="Male">Male (4.5 KM)</option>
          <option value="Female">Female (1.6 KM)</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
        >
          <option value="all">All Categories</option>
          <option value="Student">Student</option>
          <option value="Advisor RSWA">Advisor RSWA</option>
          <option value="General People">General People</option>
        </select>

        <select
          value={statusFilter}
          onChange={(e) => onStatusChange(e.target.value)}
          className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
        >
          <option value="all">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>

        <button
          type="button"
          onClick={onToggleSortOrder}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200 dark:hover:!bg-slate-700"
          title="Toggle registration sort order"
        >
          <ArrowUpDown className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
          <span>{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
        </button>
      </div>

      <div className="relative w-full sm:w-72">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search name, phone, TrxID..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />
      </div>
    </div>
  );
};

export default MarathonFiltersBar;
