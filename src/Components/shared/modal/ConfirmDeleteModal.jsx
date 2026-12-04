/* eslint-disable react/prop-types */
import { X, AlertTriangle } from "lucide-react";

const ConfirmDeleteModal = ({
  isOpen,
  onClose,
  onConfirm,
  itemName,
  itemBlood,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="backdrop-blur-xs fixed inset-0 bg-slate-900/60"
      />
      <div className="relative w-full max-w-md rounded-3xl border border-slate-200/70 bg-card p-6 shadow-2xl transition-colors dark:border-slate-800/70 dark:!bg-slate-900">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
          aria-label="Close modal"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Confirm Deletion
          </h2>
        </div>

        <p className="mb-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Are you sure you want to delete donor{" "}
          <span className="font-bold text-slate-900 dark:text-slate-100">
            {itemName}
          </span>{" "}
          (Blood Group{" "}
          <span className="font-bold text-rose-600 dark:text-rose-400">
            {itemBlood}
          </span>
          )? This action cannot be undone.
        </p>

        <div className="flex justify-end gap-2.5 border-t border-slate-200/60 pt-4 dark:border-slate-800/60">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="rounded-xl bg-rose-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700"
          >
            Delete Donor
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
