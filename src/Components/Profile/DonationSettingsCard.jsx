import { Save, Loader2, ChevronDown, SlidersHorizontal } from "lucide-react";
import { todayISO } from "./profileConstants";
import { PlainField, inputClasses, btnPrimary } from "./ProfileSharedUI";

const DonationSettingsCard = ({
  t,
  cardClasses,
  showTrackerSettings,
  setShowTrackerSettings,
  donationForm,
  setDonationForm,
  handleSaveDonationTracker,
  savingDonation,
}) => {
  return (
    <section className={`${cardClasses} !p-3 sm:!p-4`}>
      <button
        type="button"
        onClick={() => setShowTrackerSettings((prev) => !prev)}
        aria-expanded={showTrackerSettings}
        aria-controls="tracker-settings-panel"
        className="flex min-h-11 w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-200 dark:hover:bg-slate-800/60"
      >
        <span className="inline-flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 text-rose-600 dark:text-rose-400"
            aria-hidden="true"
          />
          {t.settings}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
            showTrackerSettings ? "rotate-180" : ""
          }`}
        />
      </button>

      {showTrackerSettings && (
        <form
          id="tracker-settings-panel"
          onSubmit={handleSaveDonationTracker}
          className="mt-2 space-y-4 px-3 pb-3 pt-2"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PlainField id="donation-count" label={t.settingsCount}>
              <input
                id="donation-count"
                type="number"
                min="0"
                inputMode="numeric"
                value={donationForm.donationCount}
                onChange={(e) =>
                  setDonationForm((prev) => ({
                    ...prev,
                    donationCount: e.target.value,
                  }))
                }
                className={inputClasses}
              />
            </PlainField>

            <PlainField id="last-donation-date" label={t.settingsLast}>
              <input
                id="last-donation-date"
                type="date"
                max={todayISO()}
                value={donationForm.lastDonationDate}
                onChange={(e) =>
                  setDonationForm((prev) => ({
                    ...prev,
                    lastDonationDate: e.target.value,
                  }))
                }
                className={inputClasses}
              />
            </PlainField>
          </div>

          <label
            htmlFor="donation-reminder-opt-in"
            className="flex cursor-pointer items-start gap-3 text-sm text-slate-700 dark:text-slate-300"
          >
            <input
              id="donation-reminder-opt-in"
              type="checkbox"
              checked={Boolean(donationForm.donationReminderOptIn)}
              onChange={(e) =>
                setDonationForm((prev) => ({
                  ...prev,
                  donationReminderOptIn: e.target.checked,
                }))
              }
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-rose-600 focus:ring-rose-500"
            />
            <span>{t.settingsReminder}</span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingDonation}
              className={`${btnPrimary} w-full sm:w-auto`}
            >
              {savingDonation ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{savingDonation ? t.saving : t.save}</span>
            </button>
          </div>
        </form>
      )}
    </section>
  );
};

export default DonationSettingsCard;
