import { Link } from "react-router-dom";
import { Lock } from "lucide-react";

const MarathonClosedCard = ({ onBack }) => {
  return (
    <div className="my-6 rounded-3xl border border-amber-300/80 bg-white/85 p-8 text-center shadow-lg backdrop-blur-md dark:border-amber-700/60 dark:!bg-slate-900/80 sm:p-12">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
        <Lock className="h-8 w-8" />
      </div>
      <h1 className="mt-5 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
        This form is closed. Not accepting requests.
      </h1>
      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
        Marathon registration has been closed by the administrator. New
        submissions are currently disabled.
      </p>
      <div className="mt-7 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onBack}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
        >
          Back to Project
        </button>
        <Link
          to="/"
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default MarathonClosedCard;
