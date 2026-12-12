import { HeartHandshake, Lock, Plus, Award } from "lucide-react";
import { MILESTONES } from "./profileConstants";
import { ProgressRing, btnPrimaryCompact } from "./ProfileSharedUI";

const DonationHeroCard = ({
  t,
  nf,
  cardClasses,
  eligibility,
  totalDonations,
  scrollToAddForm,
}) => {
  return (
    <section className={cardClasses}>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <HeartHandshake
            className="h-5 w-5 text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            {t.trackerTitle}
          </h2>
        </div>
        <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
          <Lock className="h-3 w-3" aria-hidden="true" />
          {t.private}
        </span>
      </div>

      <div className="flex flex-col items-center gap-6 sm:flex-row sm:items-center">
        <ProgressRing
          hasData={Boolean(eligibility)}
          eligible={Boolean(eligibility?.isEligible)}
          percent={eligibility?.progressPercent ?? 0}
          label={
            eligibility?.isEligible
              ? "✓"
              : nf.format(eligibility?.daysRemaining ?? 0)
          }
          sublabel={eligibility?.isEligible ? t.eligible : t.daysLeft}
        />

        <div className="w-full min-w-0 flex-1 space-y-4">
          <div>
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
              {t.eligibility}
            </p>
            <p
              className={`mt-0.5 text-base font-bold ${
                eligibility?.isEligible
                  ? "text-emerald-700 dark:text-emerald-300"
                  : "text-slate-900 dark:text-white"
              }`}
            >
              {!eligibility
                ? t.noDateYet
                : eligibility.isEligible
                  ? t.eligibleNow
                  : t.eligibleOn(eligibility.eligibleDateLabel)}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl bg-rose-50 p-3.5 dark:bg-rose-950/30">
              <p className="text-xs font-semibold text-rose-800/80 dark:text-rose-300/80">
                {t.totalDonations}
              </p>
              <p className="mt-0.5 text-2xl font-black text-rose-700 dark:text-rose-300">
                {nf.format(totalDonations)}{" "}
                <span className="text-sm font-medium">{t.times}</span>
              </p>
              <button
                type="button"
                onClick={scrollToAddForm}
                className={`${btnPrimaryCompact} mt-3 w-full`}
              >
                <Plus className="h-4 w-4" aria-hidden="true" />
                {t.addDonation}
              </button>
            </div>
            <div className="rounded-2xl bg-slate-50 p-3.5 dark:bg-slate-800/50">
              <p className="text-xs font-semibold text-slate-600 dark:text-slate-400">
                {t.lastDonation}
              </p>
              <p className="mt-1 text-sm font-bold text-slate-900 dark:text-white">
                {eligibility ? eligibility.lastDateLabel : t.noData}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Milestones */}
      <div className="mt-6 border-t border-slate-200/70 pt-5 dark:border-slate-800">
        <p className="mb-3 text-xs font-semibold text-slate-600 dark:text-slate-400">
          {t.milestones}
        </p>
        <ul className="flex flex-wrap gap-2">
          {MILESTONES.map((m) => {
            const earned = totalDonations >= m;
            return (
              <li
                key={m}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  earned
                    ? "bg-rose-600 text-white"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                }`}
              >
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                {t.milestoneLabel(m)}
                <span className="sr-only">
                  {earned ? " (earned)" : " (not yet)"}
                </span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
};

export default DonationHeroCard;
