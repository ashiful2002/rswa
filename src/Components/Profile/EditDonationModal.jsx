import { Save, Loader2, ImagePlus, X } from "lucide-react";
import { todayISO } from "./profileConstants";
import {
  PlainField,
  inputClasses,
  btnPrimary,
  btnSecondary,
} from "./ProfileSharedUI";

const EditDonationModal = ({
  t,
  editingDonation,
  setEditingDonation,
  closeEditDonationModal,
  handleSaveEditedDonation,
  editPhotoInputRef,
  handleEditPhotoSelect,
  savingEdit,
}) => {
  if (!editingDonation) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4"
      onClick={closeEditDonationModal}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="edit-donation-title"
        className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-slate-200 !bg-white text-slate-900 shadow-2xl dark:border-slate-700 dark:!bg-slate-900 dark:text-slate-100 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="flex justify-center pt-2 sm:hidden"
          aria-hidden="true"
        >
          <span className="h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-700" />
        </div>

        <div className="flex items-center justify-between px-5 py-4">
          <h3
            id="edit-donation-title"
            className="text-base font-bold text-slate-900 dark:text-white"
          >
            {t.editTitle}
          </h3>
          <button
            type="button"
            onClick={closeEditDonationModal}
            aria-label={t.close}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form
          onSubmit={handleSaveEditedDonation}
          className="space-y-4 px-5 pb-5"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <PlainField id="edit-serial" label={t.serial}>
              <input
                id="edit-serial"
                type="number"
                min="1"
                inputMode="numeric"
                value={editingDonation.serialNumber}
                onChange={(e) =>
                  setEditingDonation((prev) => ({
                    ...prev,
                    serialNumber: e.target.value,
                  }))
                }
                placeholder="10"
                className={inputClasses}
              />
            </PlainField>

            <PlainField id="edit-date" label={t.date}>
              <input
                id="edit-date"
                type="date"
                required
                autoFocus
                value={editingDonation.date}
                max={todayISO()}
                onChange={(e) =>
                  setEditingDonation((prev) => ({
                    ...prev,
                    date: e.target.value,
                  }))
                }
                className={inputClasses}
              />
            </PlainField>
          </div>

          <PlainField id="edit-note" label={t.note}>
            <input
              id="edit-note"
              type="text"
              value={editingDonation.note}
              onChange={(e) =>
                setEditingDonation((prev) => ({
                  ...prev,
                  note: e.target.value,
                }))
              }
              placeholder={t.notePh}
              className={inputClasses}
            />
          </PlainField>

          <div>
            <span className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.photo}
            </span>
            <input
              ref={editPhotoInputRef}
              type="file"
              accept="image/*"
              onChange={handleEditPhotoSelect}
              className="hidden"
            />
            {editingDonation.photoPreview ? (
              <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-800/50">
                <img
                  src={editingDonation.photoPreview}
                  alt=""
                  className="h-16 w-16 rounded-xl object-cover"
                />
                <div className="flex flex-col items-start gap-1">
                  <button
                    type="button"
                    onClick={() => editPhotoInputRef.current?.click()}
                    className="rounded-lg px-1 text-sm font-semibold text-rose-700 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-rose-300"
                  >
                    {t.photoChange}
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingDonation((prev) => ({
                        ...prev,
                        photoUrl: "",
                        photoFile: null,
                        photoPreview: "",
                      }))
                    }
                    className="rounded-lg px-1 text-sm font-medium text-slate-600 hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:text-slate-400"
                  >
                    {t.photoRemove}
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => editPhotoInputRef.current?.click()}
                className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-slate-300 px-4 py-5 text-sm font-medium text-slate-600 transition-colors hover:border-rose-400 hover:bg-rose-50/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-950/20"
              >
                <ImagePlus className="h-5 w-5" aria-hidden="true" />
                {t.photoDrop}
              </button>
            )}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-slate-200/70 pt-4 dark:border-slate-800 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeEditDonationModal}
              className={`${btnSecondary} w-full sm:w-auto`}
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={savingEdit}
              className={`${btnPrimary} w-full sm:w-auto`}
            >
              {savingEdit ? (
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{savingEdit ? t.saving : t.save}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditDonationModal;
