const MarathonSettingsModal = ({
  isOpen,
  settingsForm,
  setSettingsForm,
  savingSettings,
  onClose,
  onSubmit,
}) => {
  if (!isOpen) return null;

  return (
    <div className="backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200/80 bg-card p-6 shadow-xl dark:border-slate-800 dark:!bg-slate-900"
      >
        <h3 className="text-lg font-bold text-slate-900 dark:text-white">
          Marathon Slot &amp; Payment Settings
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Male Slot Limit (4.5 KM)
            </label>
            <input
              type="number"
              min="1"
              value={settingsForm.maleSlotLimit}
              onChange={(e) =>
                setSettingsForm((p) => ({
                  ...p,
                  maleSlotLimit: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Female Slot Limit (1.6 KM)
            </label>
            <input
              type="number"
              min="1"
              value={settingsForm.femaleSlotLimit}
              onChange={(e) =>
                setSettingsForm((p) => ({
                  ...p,
                  femaleSlotLimit: e.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
            Registration Fee (৳)
          </label>
          <input
            type="number"
            min="0"
            value={settingsForm.registrationFee}
            onChange={(e) =>
              setSettingsForm((p) => ({
                ...p,
                registrationFee: e.target.value,
              }))
            }
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              bKash Number
            </label>
            <input
              type="text"
              value={settingsForm.bKash}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, bKash: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Nagad Number
            </label>
            <input
              type="text"
              value={settingsForm.Nagad}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, Nagad: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
              Rocket Number
            </label>
            <input
              type="text"
              value={settingsForm.Rocket}
              onChange={(e) =>
                setSettingsForm((p) => ({ ...p, Rocket: e.target.value }))
              }
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={savingSettings}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
          >
            {savingSettings ? "Saving..." : "Save Settings"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default MarathonSettingsModal;
