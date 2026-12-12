import { Droplet } from "lucide-react";

export const inputClasses =
  "w-full rounded-xl border border-slate-300 !bg-white px-4 py-3 min-h-12 text-base sm:text-sm text-slate-900 placeholder:text-slate-500 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:!bg-slate-800/60 dark:text-white dark:placeholder:text-slate-400";

export const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900";

export const btnBase =
  "inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold transition-all duration-100 disabled:cursor-not-allowed disabled:opacity-60";

export const btnPrimary = `${btnBase} ${focusRing} bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-[0_4px_0_0_#9f1239,0_10px_18px_-6px_rgba(225,29,72,0.55)] hover:from-rose-500 hover:to-rose-700 active:translate-y-[3px] active:shadow-[0_1px_0_0_#9f1239,0_3px_8px_-4px_rgba(225,29,72,0.5)] disabled:shadow-none disabled:active:translate-y-0`;

export const btnPrimaryCompact = btnPrimary
  .replace("min-h-12", "min-h-11")
  .replace("px-6 py-3 text-base", "px-4 py-2 text-sm");

export const btnSecondary = `${btnBase} ${focusRing} border border-slate-300 !bg-white text-slate-800 shadow-[0_3px_0_0_#cbd5e1] hover:!bg-slate-50 active:translate-y-[2px] active:shadow-[0_1px_0_0_#cbd5e1] dark:border-slate-600 dark:!bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_0_#0f172a] dark:hover:!bg-slate-700`;

export const PlainField = ({ id, label, hint, children }) => (
  <div>
    <label
      htmlFor={id}
      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
    >
      {label}
    </label>
    {children}
    {hint && (
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{hint}</p>
    )}
  </div>
);

export const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
    {children}
  </h3>
);

export const ProgressRing = ({ percent, eligible, hasData, label, sublabel }) => {
  const R = 40;
  const C = 2 * Math.PI * R;
  const offset = hasData ? C * (1 - percent / 100) : C;
  const stroke = eligible ? "stroke-emerald-500" : "stroke-amber-500";
  return (
    <div className="relative h-32 w-32 shrink-0">
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90">
        <circle
          cx="50"
          cy="50"
          r={R}
          strokeWidth="9"
          fill="none"
          className="stroke-slate-200 dark:stroke-slate-700"
        />
        {hasData && (
          <circle
            cx="50"
            cy="50"
            r={R}
            strokeWidth="9"
            fill="none"
            strokeLinecap="round"
            className={stroke}
            strokeDasharray={C}
            strokeDashoffset={offset}
            style={{ transition: "stroke-dashoffset .7s ease" }}
          />
        )}
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
        {hasData ? (
          <>
            <span className="text-2xl font-black leading-none text-slate-900 dark:text-white">
              {label}
            </span>
            <span className="mt-1 text-xs font-medium text-slate-600 dark:text-slate-400">
              {sublabel}
            </span>
          </>
        ) : (
          <Droplet className="h-7 w-7 text-slate-400" aria-hidden="true" />
        )}
      </div>
    </div>
  );
};
