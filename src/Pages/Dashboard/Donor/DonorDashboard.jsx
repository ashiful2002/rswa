import { Link } from "react-router-dom";
import { Droplet, Home, CheckCircle2 } from "lucide-react";
import useAuth from "../../../hooks/useAuth";

const DonorDashboard = () => {
  const { user } = useAuth();
  const displayName =
    user?.displayName || user?.email?.split("@")[0] || "Member";
  const initial = displayName.charAt(0).toUpperCase();

  return (
    <div className="mx-auto max-w-xl py-6">
      <div className="rounded-3xl border border-slate-200/80 bg-card p-6 text-center shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-10">
        {/* Avatar */}
        {user?.photoURL ? (
          <img
            src={user.photoURL}
            alt={displayName}
            referrerPolicy="no-referrer"
            className="mx-auto h-16 w-16 rounded-full object-cover ring-4 ring-emerald-500/20"
          />
        ) : (
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-600 text-xl font-bold text-white ring-4 ring-emerald-500/20">
            {initial}
          </div>
        )}

        {/* Signed-in Pill */}
        <div className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5" />
          <span>Signed in as Donor</span>
        </div>

        <h2 className="mt-3 text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
          Welcome, {displayName}
        </h2>
        {user?.email && (
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {user.email}
          </p>
        )}

        <p className="mx-auto mt-3 max-w-sm text-xs leading-relaxed text-slate-600 dark:text-slate-300">
          Your RSWA account is active. You can browse blood donors or return to
          the main website anytime.
        </p>

        {/* Simple Actions */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/blood"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white no-underline shadow-sm transition-colors hover:bg-emerald-700"
          >
            <Droplet className="h-4 w-4" />
            <span>Blood Bank</span>
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/70 px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Home className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DonorDashboard;
