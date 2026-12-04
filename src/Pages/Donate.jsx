import { Link } from "react-router-dom";
import { HeartHandshake, ArrowLeft } from "lucide-react";
import SEO from "../Components/shared/SEO";

const Donate = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <SEO
        title="Donate & Support | RSWA"
        description="Support Rowmari Students Welfare Association initiatives and community welfare programs."
      />
      <div className="mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-12">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
          <HeartHandshake className="h-7 w-7" />
        </div>
        <h1 className="mb-3 text-2xl font-bold text-slate-900 dark:text-white sm:text-3xl">
          Donations Coming Soon
        </h1>
        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
          Online donation options for RSWA&apos;s educational and social welfare
          programs are currently being prepared. In the meantime, feel free to
          explore our completed projects or reach out to our team.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link
            to="/projects"
            className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white no-underline shadow-sm transition-colors hover:bg-emerald-700"
          >
            Explore Our Projects
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
};

export default Donate;
