import {
  User,
  Phone,
  Droplet,
  GraduationCap,
  MapPin,
  Home,
  CheckCircle2,
  Save,
  Loader2,
  HeartHandshake,
  Pencil,
} from "lucide-react";
import { InputField, SelectField } from "../shared/FormFields";
import {
  BLOOD_GROUP_OPTIONS,
  getInitials,
  shortBloodGroup,
} from "./profileConstants";
import { SectionTitle, btnPrimary } from "./ProfileSharedUI";

const ProfileTabContent = ({
  t,
  lang,
  nf,
  user,
  formData,
  setFormData,
  cardClasses,
  completeDone,
  completenessCount,
  completePercent,
  isEditingProfile,
  setIsEditingProfile,
  setActiveTab,
  handleChange,
  handleSubmit,
  lookupStatus,
  saving,
}) => {
  return (
    <>
      {/* Header card */}
      <section className={cardClasses}>
        <div className="flex items-center gap-3 sm:gap-4">
          <div
            aria-hidden="true"
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-slate-900 text-base font-bold text-white dark:bg-slate-700 sm:h-16 sm:w-16 sm:text-xl"
          >
            {getInitials(formData.displayName)}
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-slate-900 dark:text-white sm:text-xl">
              {formData.displayName || t.fullNamePh}
            </h2>
            <p className="truncate text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {user?.email}
            </p>
          </div>

          <div
            className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-full text-lg font-black sm:h-16 sm:w-16 sm:text-2xl ${
              formData.bloodGroup
                ? "bg-rose-600 text-white shadow-lg shadow-rose-600/25"
                : "border-2 border-dashed border-slate-300 text-slate-400 dark:border-slate-700"
            }`}
            title={t.bloodGroup}
          >
            {formData.bloodGroup ? (
              shortBloodGroup(formData.bloodGroup)
            ) : (
              <Droplet className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
            )}
          </div>
        </div>

        <div className="mt-4">
          <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
            <span>
              {t.completeness(
                nf.format(completeDone),
                nf.format(completenessCount),
              )}
            </span>
            <span>{nf.format(completePercent)}%</span>
          </div>
          <div
            role="progressbar"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={completePercent}
            className="h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700"
          >
            <div
              className={`h-full rounded-full transition-all duration-500 ${
                completePercent === 100 ? "bg-emerald-500" : "bg-rose-500"
              }`}
              style={{ width: `${completePercent}%` }}
            />
          </div>
          {completePercent === 100 && !isEditingProfile && (
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-200/80 bg-emerald-50/80 px-3.5 py-2.5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
              <span className="text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                {lang === "bn"
                  ? "আপনার প্রোফাইল ১০০% সম্পূর্ণ হয়েছে!"
                  : "Your profile is 100% complete!"}
              </span>
              <button
                type="button"
                onClick={() => setActiveTab("donation")}
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                <HeartHandshake className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabTracker}</span>
              </button>
            </div>
          )}
        </div>
      </section>

      {!isEditingProfile ? (
        <section className={`${cardClasses} space-y-6`}>
          <div className="flex flex-col gap-3 border-b border-slate-100 pb-4 dark:border-slate-800 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {lang === "bn" ? "প্রোফাইল তথ্য" : "Profile Information"}
              </h3>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                {lang === "bn"
                  ? "আপনার সংরক্ষিত ব্যক্তিগত ও রক্তদাতার তথ্য"
                  : "Your saved personal and blood donor details"}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingProfile(true)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-rose-700 sm:w-auto"
            >
              <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t.edit}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <User className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.fullName}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {formData.displayName || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.phone}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {formData.phone || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <Droplet className="mt-0.5 h-4 w-4 shrink-0 text-rose-500" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.bloodGroup}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {formData.bloodGroup || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.sscBatch}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {formData.sscBatch || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.presentAddress}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {formData.presentAddress || "—"}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
              <Home className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  {t.permanentAddress}
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-900 dark:text-white">
                  {formData.permanentAddress || "—"}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50/70 px-4 py-3 dark:border-slate-800 dark:bg-slate-800/40">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.showInBloodBank}
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                formData.showInBloodBank
                  ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                  : "bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300"
              }`}
            >
              {formData.showInBloodBank
                ? lang === "bn"
                  ? "দৃশ্যমান"
                  : "Visible"
                : lang === "bn"
                  ? "লুকানো"
                  : "Hidden"}
            </span>
          </div>
        </section>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className={`${cardClasses} space-y-8`}>
            {/* Contact */}
            <fieldset className="space-y-4">
              <legend className="mb-1">
                <SectionTitle>{t.sectionContact}</SectionTitle>
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="relative">
                  <InputField
                    id="profile-phone"
                    name="phone"
                    type="tel"
                    label={t.phone}
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="017XXXXXXXX"
                    icon={Phone}
                    required
                  />
                  <span
                    className="pointer-events-none absolute bottom-2.5 right-3"
                    aria-live="polite"
                  >
                    {lookupStatus === "checking" && (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin text-slate-500"
                          aria-hidden="true"
                        />
                        <span className="sr-only">{t.lookupChecking}</span>
                      </>
                    )}
                    {lookupStatus === "found" && (
                      <CheckCircle2
                        className="h-4 w-4 text-emerald-600"
                        aria-hidden="true"
                      />
                    )}
                  </span>
                </div>
                <InputField
                  id="profile-name"
                  name="displayName"
                  label={t.fullName}
                  value={formData.displayName}
                  onChange={handleChange}
                  placeholder={t.fullNamePh}
                  icon={User}
                  required
                />
              </div>
              {lookupStatus === "found" && (
                <p className="rounded-xl bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300">
                  {t.lookupFound}
                </p>
              )}
            </fieldset>

            {/* Blood & education */}
            <fieldset className="space-y-4">
              <legend className="mb-1">
                <SectionTitle>{t.sectionBlood}</SectionTitle>
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <SelectField
                  id="profile-blood-group"
                  name="bloodGroup"
                  label={t.bloodGroup}
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  options={BLOOD_GROUP_OPTIONS}
                  placeholder={t.bloodGroupPh}
                  icon={Droplet}
                  required
                />
                <InputField
                  id="profile-ssc-batch"
                  name="sscBatch"
                  label={t.sscBatch}
                  value={formData.sscBatch}
                  onChange={handleChange}
                  placeholder={t.sscBatchPh}
                  icon={GraduationCap}
                />
              </div>
            </fieldset>

            {/* Address */}
            <fieldset className="space-y-4">
              <legend className="mb-1">
                <SectionTitle>{t.sectionAddress}</SectionTitle>
              </legend>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  id="profile-present-address"
                  name="presentAddress"
                  label={t.presentAddress}
                  value={formData.presentAddress}
                  onChange={handleChange}
                  placeholder={t.presentAddressPh}
                  icon={MapPin}
                  required
                />
                <InputField
                  id="profile-permanent-address"
                  name="permanentAddress"
                  label={t.permanentAddress}
                  value={formData.permanentAddress}
                  onChange={handleChange}
                  placeholder={t.permanentAddressPh}
                  icon={Home}
                />
              </div>
            </fieldset>

            {/* Privacy toggle */}
            <div className="flex items-start justify-between gap-4 rounded-2xl bg-slate-50 p-4 dark:bg-slate-800/50">
              <div id="blood-bank-toggle-label" className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {t.showInBloodBank}
                </p>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  {t.showInBloodBankDesc}
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={Boolean(formData.showInBloodBank)}
                aria-labelledby="blood-bank-toggle-label"
                onClick={() =>
                  setFormData((prev) => ({
                    ...prev,
                    showInBloodBank: !prev.showInBloodBank,
                  }))
                }
                className={`relative mt-0.5 inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900 ${
                  formData.showInBloodBank
                    ? "bg-emerald-600"
                    : "bg-slate-300 dark:bg-slate-600"
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    formData.showInBloodBank
                      ? "translate-x-6"
                      : "translate-x-1"
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Sticky save bar */}
          <div className="sticky bottom-0 z-10 -mx-1 flex flex-col-reverse gap-2 rounded-2xl border border-slate-200 bg-white/85 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur dark:border-slate-800 dark:!bg-slate-900/90 sm:flex-row sm:justify-end">
            <button
              type="button"
              disabled={saving}
              onClick={() => setIsEditingProfile(false)}
              className="w-full rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800 sm:w-auto"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={saving}
              className={`${btnPrimary} w-full sm:w-auto`}
            >
              {saving ? (
                <Loader2
                  className="h-4 w-4 animate-spin"
                  aria-hidden="true"
                />
              ) : (
                <Save className="h-4 w-4" aria-hidden="true" />
              )}
              <span>{saving ? t.submitting : t.saveProfile}</span>
            </button>
          </div>
        </form>
      )}
    </>
  );
};

export default ProfileTabContent;
