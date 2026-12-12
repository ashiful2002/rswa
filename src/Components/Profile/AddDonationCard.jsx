import {
  Save,
  Loader2,
  ImagePlus,
  Trash2,
  Download,
  RefreshCw,
} from "lucide-react";
import { DONATION_TAGLINES } from "../../Pages/Dashboard/Profile/renderDonationFrame";
import { todayISO } from "./profileConstants";
import { PlainField, inputClasses } from "./ProfileSharedUI";

const AddDonationCard = ({
  t,
  lang,
  nf,
  cardClasses,
  addFormRef,
  isNewMode,
  highlightAdd,
  setDonationEntryMode,
  handleLogNewDonation,
  newDonationDate,
  setNewDonationDate,
  newDonationSerial,
  setNewDonationSerial,
  totalDonations,
  newDonationNote,
  setNewDonationNote,
  photoInputRef,
  handlePhotoSelect,
  newDonationPhotoPreview,
  frameCanvasRef,
  handleDownloadFramedPhoto,
  clearSelectedPhoto,
  isCustomTagline,
  setIsCustomTagline,
  selectedTagline,
  setSelectedTagline,
  customTagline,
  setCustomTagline,
  convertingPhoto,
  dragOver,
  setDragOver,
  handlePhotoDrop,
  savingDonation,
  uploadingPhoto,
}) => {
  return (
    <section
      ref={addFormRef}
      className={`${cardClasses} scroll-mt-4 transition-all duration-500 ${
        isNewMode
          ? "!border-emerald-200/90 !bg-emerald-50/75 dark:!border-emerald-900/50 dark:!bg-emerald-950/30"
          : "!border-rose-200/90 !bg-rose-50/75 dark:!border-rose-900/50 dark:!bg-rose-950/30"
      } ${
        highlightAdd
          ? isNewMode
            ? "ring-2 ring-emerald-500 ring-offset-2 dark:ring-offset-slate-950"
            : "ring-2 ring-rose-500 ring-offset-2 dark:ring-offset-slate-950"
          : ""
      }`}
    >
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3
            className={`text-base font-bold ${
              isNewMode
                ? "text-emerald-800 dark:text-emerald-300"
                : "text-rose-700 dark:text-rose-300"
            }`}
          >
            {isNewMode ? "নতুন রক্তদান এ্যাড করুন" : "পুরানো রক্তদান যোগ করুন"}
          </h3>
          <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
            {isNewMode ? t.addDonationDesc : t.olderDesc}
          </p>
        </div>
        <span
          className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${
            isNewMode
              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
              : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
          }`}
        >
          {isNewMode ? "নতুন রক্তদান" : "পুরানো রেকর্ড"}
        </span>
      </div>

      {/* Segmented Mode Toggle */}
      <div
        role="tablist"
        aria-label={t.addDonation}
        className="mb-5 grid grid-cols-1 gap-2 rounded-2xl border border-slate-200 bg-slate-100/80 p-1.5 dark:border-slate-800 dark:bg-slate-800/60 sm:grid-cols-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={isNewMode}
          onClick={() => setDonationEntryMode("new")}
          className={`rounded-xl px-3.5 py-2.5 text-left transition-all ${
            isNewMode
              ? "!bg-emerald-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:!bg-slate-900/50"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-bold ${
                isNewMode ? "text-white" : "text-slate-700 dark:text-slate-200"
              }`}
            >
              নতুন রক্তদান
            </span>
            {isNewMode && <span className="h-2 w-2 rounded-full bg-white" />}
          </div>
          <p
            className={`mt-0.5 text-[11px] ${
              isNewMode
                ? "text-emerald-50"
                : "text-slate-500 dark:text-slate-400"
            }`}
          >
            মোট রক্তদান +১ বাড়বে
          </p>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={!isNewMode}
          onClick={() => setDonationEntryMode("backfill")}
          className={`rounded-xl px-3.5 py-2.5 text-left transition-all ${
            !isNewMode
              ? "!bg-rose-600 text-white shadow-sm"
              : "text-slate-600 hover:bg-white/70 dark:text-slate-300 dark:hover:!bg-slate-900/50"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className={`text-xs font-bold ${
                !isNewMode ? "text-white" : "text-slate-700 dark:text-slate-200"
              }`}
            >
              পুরানো রেকর্ড
            </span>
            {!isNewMode && <span className="h-2 w-2 rounded-full bg-white" />}
          </div>
          <p
            className={`mt-0.5 text-[11px] ${
              !isNewMode ? "text-rose-50" : "text-slate-500 dark:text-slate-400"
            }`}
          >
            মোট সংখ্যা অপরিবর্তিত থাকবে
          </p>
        </button>
      </div>

      <form onSubmit={handleLogNewDonation} className="space-y-4">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <PlainField id="new-donation-date" label={t.date}>
            <input
              id="new-donation-date"
              type="date"
              required
              value={newDonationDate}
              max={todayISO()}
              onChange={(e) => setNewDonationDate(e.target.value)}
              className={inputClasses}
            />
          </PlainField>

          <PlainField
            id="new-donation-serial"
            label={t.serial}
            hint={
              isNewMode
                ? t.serialHint(nf.format(totalDonations + 1))
                : t.serialHintOlder
            }
          >
            <input
              id="new-donation-serial"
              type="number"
              min="1"
              inputMode="numeric"
              value={newDonationSerial}
              onChange={(e) => setNewDonationSerial(e.target.value)}
              placeholder={isNewMode ? String(totalDonations + 1) : "10"}
              className={inputClasses}
            />
          </PlainField>
        </div>

        <PlainField id="new-donation-note" label={t.note}>
          <input
            id="new-donation-note"
            type="text"
            value={newDonationNote}
            onChange={(e) => setNewDonationNote(e.target.value)}
            placeholder={t.notePh}
            className={inputClasses}
          />
        </PlainField>

        {/* Photo & Live Frame Preview */}
        <div className="space-y-3">
          <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            {lang === "bn"
              ? "ছবি ও ফ্রেম প্রিভিউ (ঐচ্ছিক)"
              : "Photo & Frame Preview (Optional)"}
          </span>
          <input
            ref={photoInputRef}
            type="file"
            accept="image/*,.heic,.heif"
            onChange={handlePhotoSelect}
            className="hidden"
          />
          {newDonationPhotoPreview ? (
            <div className="space-y-3">
              <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-1.5 dark:border-slate-700 dark:bg-slate-800/60 sm:p-2">
                <canvas
                  ref={frameCanvasRef}
                  className="mx-auto block max-h-[420px] w-auto max-w-full rounded-xl shadow-sm"
                />
              </div>

              {/* Action Buttons Below Preview */}
              <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2">
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="shadow-xs inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === "bn" ? "পরিবর্তন" : "Change"}</span>
                </button>

                <button
                  type="button"
                  onClick={clearSelectedPhoto}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/60"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === "bn" ? "সরান" : "Remove"}</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadFramedPhoto}
                  className={`mt-2 inline-flex min-h-11 items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 sm:mt-0 ${
                    isNewMode
                      ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500"
                      : "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
                  }`}
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>{lang === "bn" ? "ডাউনলোড" : "Download"}</span>
                </button>
              </div>

              {/* Tagline Selector */}
              <div className="space-y-2 pt-1">
                <span className="block text-xs font-bold text-slate-800 dark:text-slate-200">
                  {lang === "bn" ? "ট্যাগলাইন বেছে নিন" : "Choose Tagline"}
                </span>
                <div className="flex flex-wrap gap-2">
                  {DONATION_TAGLINES.map((tagline) => {
                    const active =
                      !isCustomTagline && selectedTagline === tagline;
                    return (
                      <button
                        key={tagline}
                        type="button"
                        onClick={() => {
                          setIsCustomTagline(false);
                          setSelectedTagline(tagline);
                        }}
                        className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                          active
                            ? "bg-emerald-600 text-white shadow-sm"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                        }`}
                      >
                        {tagline}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setIsCustomTagline(true)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                      isCustomTagline
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "border border-dashed border-slate-300 bg-white text-slate-600 hover:border-emerald-500 hover:text-emerald-700 dark:border-slate-700 dark:!bg-slate-900 dark:text-slate-300"
                    }`}
                  >
                    {lang === "bn" ? "+ কাস্টম লিখুন" : "+ Custom"}
                  </button>
                </div>

                {isCustomTagline && (
                  <input
                    type="text"
                    maxLength={60}
                    value={customTagline}
                    onChange={(e) => setCustomTagline(e.target.value)}
                    placeholder={
                      lang === "bn"
                        ? "আপনার কাস্টম ট্যাগলাইন লিখুন..."
                        : "Write your custom tagline..."
                    }
                    className={`${inputClasses} mt-2 border-emerald-500/70 focus:border-emerald-600`}
                  />
                )}
              </div>
            </div>
          ) : (
            <button
              type="button"
              disabled={convertingPhoto}
              onClick={() => photoInputRef.current?.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handlePhotoDrop}
              className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-7 text-sm font-medium transition-colors focus:outline-none disabled:opacity-60 ${
                isNewMode
                  ? dragOver
                    ? "border-emerald-500 bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300"
                    : "border-slate-300 text-slate-600 hover:border-emerald-400 hover:bg-emerald-50/50 focus-visible:ring-2 focus-visible:ring-emerald-500 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-emerald-950/20"
                  : dragOver
                    ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
                    : "border-slate-300 text-slate-600 hover:border-rose-400 hover:bg-rose-50/50 focus-visible:ring-2 focus-visible:ring-rose-500 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-950/20"
              }`}
            >
              {convertingPhoto ? (
                <Loader2 className="h-6 w-6 animate-spin" aria-hidden="true" />
              ) : (
                <ImagePlus className="h-6 w-6" aria-hidden="true" />
              )}
              <span>
                {convertingPhoto
                  ? lang === "bn"
                    ? "ছবি প্রস্তুত হচ্ছে..."
                    : "Preparing photo..."
                  : t.photoDrop}
              </span>
            </button>
          )}
        </div>

        <div className="flex justify-end pt-1">
          <button
            type="submit"
            disabled={savingDonation || !newDonationDate}
            className={`inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 dark:focus-visible:ring-offset-slate-900 sm:w-auto ${
              isNewMode
                ? "bg-emerald-600 hover:bg-emerald-700 focus-visible:ring-emerald-500"
                : "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
            }`}
          >
            {savingDonation ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Save className="h-4 w-4" aria-hidden="true" />
            )}
            <span>
              {uploadingPhoto
                ? t.uploading
                : isNewMode
                  ? t.submitNew
                  : t.submitOlder}
            </span>
          </button>
        </div>
      </form>
    </section>
  );
};

export default AddDonationCard;
