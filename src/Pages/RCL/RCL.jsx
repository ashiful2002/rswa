import { Link } from "react-router-dom";
import { Trophy, ArrowLeft } from "lucide-react";
import SEO from "../../Components/shared/SEO";

const RCL = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <SEO
        title="RCL | RSWA"
        description="Rowmari Cricket League (RCL) updates and tournament details organized by RSWA."
      />
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-12">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <Trophy className="h-7 w-7" />
        </div>
        <h1 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          RCL Portal Coming Soon
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Tournament fixtures, teams, and results will be published here soon.
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white no-underline shadow-sm transition-colors hover:bg-emerald-700"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Home
        </Link>
      </div>
    </div>
  );
};

export default RCL;
