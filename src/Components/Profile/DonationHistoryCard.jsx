import Swal from "sweetalert2";
import { Droplet, Plus, Trash2, ImagePlus, Pencil } from "lucide-react";
import { btnPrimary } from "./ProfileSharedUI";

const DonationHistoryCard = ({
  t,
  nf,
  cardClasses,
  donationHistory,
  unlistedDonations,
  totalDonations,
  fmtDate,
  openEditDonationModal,
  handleRemoveHistoryItem,
  scrollToAddForm,
}) => {
  return (
    <section
      className={`${cardClasses} !border-rose-200/80 !bg-rose-50/50 dark:!border-rose-900/40 dark:!bg-rose-950/20`}
    >
      <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
        <h3 className="text-base font-bold text-slate-900 dark:text-white">
          {t.historyTitle}
        </h3>
        {(donationHistory.length > 0 || unlistedDonations > 0) && (
          <p className="text-xs text-slate-600 dark:text-slate-400">
            {t.historySub(
              nf.format(totalDonations),
              nf.format(donationHistory.length),
            )}
          </p>
        )}
      </div>

      {donationHistory.length > 0 || unlistedDonations > 0 ? (
        <ol className="relative space-y-4 border-l-2 border-rose-200 pl-6 dark:border-rose-900/60">
          {donationHistory.map((item, idx) => {
            const milestoneNum =
              typeof item.serialNumber === "number" && item.serialNumber > 0
                ? item.serialNumber
                : Math.max(1, totalDonations - idx);
            return (
              <li
                key={`${item.date}-${milestoneNum}-${idx}`}
                className="relative"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[37px] top-4 flex h-6 min-w-6 items-center justify-center rounded-full bg-rose-600 px-1 text-[11px] font-bold text-white ring-4 ring-white dark:ring-slate-900"
                >
                  {nf.format(milestoneNum)}
                </span>

                <div className="overflow-hidden rounded-2xl bg-slate-50 dark:bg-slate-800/40">
                  {item.photoUrl && (
                    <button
                      type="button"
                      onClick={() =>
                        Swal.fire({
                          imageUrl: item.photoUrl,
                          imageAlt: "",
                          title: `${t.donationNo(nf.format(milestoneNum))} · ${fmtDate(item.date, "long")}`,
                          text: item.note || "",
                          confirmButtonColor: "#e11d48",
                          confirmButtonText: t.close,
                        })
                      }
                      aria-label={t.viewPhoto}
                      className="group relative block aspect-[16/10] w-full overflow-hidden bg-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-rose-500 dark:bg-slate-700"
                    >
                      <img
                        src={item.photoUrl}
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-active:scale-[1.03]"
                      />
                    </button>
                  )}

                  <div className="flex items-center gap-2 p-3">
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {fmtDate(item.date)}
                      </p>
                      <p className="truncate text-sm text-slate-600 dark:text-slate-400">
                        {t.donationNo(nf.format(milestoneNum))}
                        {item.note ? ` · ${item.note}` : ""}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center">
                      {!item.photoUrl && (
                        <button
                          type="button"
                          onClick={() => openEditDonationModal(item, idx)}
                          aria-label={t.addPhoto}
                          className="flex h-11 w-11 items-center justify-center rounded-xl text-rose-600 transition-colors hover:focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-95 dark:text-rose-300 dark:hover:bg-slate-800"
                        >
                          <ImagePlus className="h-5 w-5" aria-hidden="true" />
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => openEditDonationModal(item, idx)}
                        aria-label={`${t.edit}: ${t.donationNo(nf.format(milestoneNum))}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-95 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                      >
                        <Pencil className="h-5 w-5" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleRemoveHistoryItem(idx)}
                        aria-label={`${t.remove}: ${t.donationNo(nf.format(milestoneNum))}`}
                        className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-rose-50 hover:text-rose-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-95 dark:hover:bg-rose-950/40 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </li>
            );
          })}

          {unlistedDonations > 0 && (
            <li className="relative">
              <span
                aria-hidden="true"
                className="absolute -left-[31px] top-4 h-3 w-3 rounded-full border-2 border-slate-300 ring-4 ring-white dark:border-slate-600 dark:bg-slate-900 dark:ring-slate-900"
              />
              <p className="rounded-2xl border border-dashed border-slate-300 px-3 py-3 text-sm text-slate-600 dark:border-slate-700 dark:text-slate-400">
                {t.unlisted(nf.format(unlistedDonations))}
              </p>
            </li>
          )}
        </ol>
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl bg-slate-50 px-4 py-10 text-center dark:bg-slate-800/40">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/50 dark:text-rose-300">
            <Droplet className="h-7 w-7" aria-hidden="true" />
          </div>
          <div>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {t.historyEmptyTitle}
            </p>
            <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
              {t.historyEmptyText}
            </p>
          </div>
          <button
            type="button"
            onClick={scrollToAddForm}
            className={`${btnPrimary} w-full sm:w-auto`}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            {t.historyEmptyCta}
          </button>
        </div>
      )}
    </section>
  );
};

export default DonationHistoryCard;
