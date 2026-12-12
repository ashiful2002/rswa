import { Link } from "react-router-dom";
import { CheckCircle2 } from "lucide-react";

const MarathonSuccessCard = ({ submittedData, onReset }) => {
  return (
    <div className="rounded-3xl border border-emerald-500/20 bg-white/75 p-8 text-center shadow-sm backdrop-blur-md dark:border-emerald-500/15 dark:!bg-slate-900/65">
      <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
        <CheckCircle2 className="h-8 w-8" />
      </div>
      <h2 className="text-xl font-bold text-slate-900 dark:text-white">
        Registration Received!
      </h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Thank you,{" "}
        <strong className="text-slate-900 dark:text-white">
          {submittedData.name}
        </strong>
        . Your registration for{" "}
        <strong>
          {submittedData.gender === "Male" ? "5 KM (Male)" : "2 KM (Female)"}
        </strong>{" "}
        is pending TrxID verification (
        <span className="font-mono font-bold">
          {submittedData.transactionId}
        </span>
        ).
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button
          type="button"
          onClick={onReset}
          className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
        >
          Register Another Runner
        </button>
        <Link
          to="/"
          className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default MarathonSuccessCard;
