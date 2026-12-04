import { Link } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import SEO from "../Components/shared/SEO";

const Forbidden = () => {
  return (
    <div className="mx-auto px-4">
      <SEO title="Access Denied (403) | RSWA" noIndex />
      <div className="flex min-h-[75vh] flex-col items-center justify-center px-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-rose-100 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
          <ShieldAlert className="h-9 w-9" />
        </div>
        <h1 className="mb-2 text-5xl font-extrabold text-rose-600 dark:text-rose-400">
          403
        </h1>
        <h2 className="mb-3 text-2xl font-bold text-slate-800 dark:text-slate-100">
          Access Denied
        </h2>
        <p className="mb-8 max-w-md text-sm text-slate-600 dark:text-slate-400">
          You do not have permission to view this page. Please contact an
          administrator if you believe this is a mistake.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/"
            className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-semibold text-white no-underline shadow-md transition-colors hover:bg-emerald-700"
          >
            Go Back Home
          </Link>
          <Link
            to="/signin"
            className="rounded-xl border border-slate-200 bg-white px-6 py-2.5 text-sm font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Forbidden;
