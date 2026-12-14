import {
  User,
  Phone,
  Mail,
  Building2,
  Briefcase,
  MapPin,
  Droplet,
  Loader2,
} from "lucide-react";
import { InputField, SelectField } from "../shared/FormFields";
import {
  BLOOD_GROUP_OPTIONS,
  CATEGORIES,
  T_SHIRT_SIZES,
} from "./marathonConstants";

const MarathonRunnerFields = ({
  formData,
  setFormData,
  onChange,
  registrationFee,
  lookupStatus,
  maleRemaining,
  femaleRemaining,
  isStudent,
  allowedCategories = ["Student", "Advisor RSWA", "General People"],
}) => {
  const visibleCategories = CATEGORIES.filter((cat) =>
    allowedCategories.includes(cat.id),
  );
  const isAdvisorsOnly =
    allowedCategories.length === 1 && allowedCategories[0] === "Advisor RSWA";
  const genderOptions = [
    {
      value: "Male",
      distance: "5 KM",
      meta: `${maleRemaining} slots left`,
      activeCard:
        "border-emerald-500/60 bg-emerald-50/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40",
      radioRing: "border-emerald-600 dark:border-emerald-400",
      radioDot: "bg-emerald-600 dark:bg-emerald-400",
      badge:
        "bg-emerald-100/80 text-emerald-700 dark:bg-emerald-900/60 dark:text-emerald-300",
    },
    {
      value: "Female",
      distance: "2 KM",
      meta: `${femaleRemaining} slots left`,
      activeCard:
        "border-rose-500/60 bg-rose-50/70 ring-2 ring-rose-500/15 dark:border-rose-500/50 dark:bg-rose-950/35",
      radioRing: "border-rose-600 dark:border-rose-400",
      radioDot: "bg-rose-600 dark:bg-rose-400",
      badge:
        "bg-rose-100/80 text-rose-700 dark:bg-rose-900/60 dark:text-rose-300",
    },
  ];

  return (
    <>
      {/* Category Selection */}
      <div>
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <label className="block text-sm font-bold text-slate-800 dark:text-slate-100">
            Select Category <span className="text-rose-500">*</span>
          </label>
          {isAdvisorsOnly && (
            <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              Open for Advisors Only
            </span>
          )}
        </div>
        <div
          className={`grid grid-cols-1 gap-3 ${
            visibleCategories.length === 1
              ? "sm:grid-cols-1"
              : visibleCategories.length === 2
                ? "sm:grid-cols-2"
                : "sm:grid-cols-3"
          }`}
        >
          {visibleCategories.map((cat) => {
            const active = formData.category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="radio"
                aria-checked={active}
                onClick={() =>
                  setFormData((prev) => ({ ...prev, category: cat.id }))
                }
                className={`flex items-start gap-3 rounded-2xl border p-3.5 text-left transition-all ${
                  active
                    ? "border-emerald-500/60 bg-emerald-50/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40"
                    : "border-slate-200/70 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
                }`}
              >
                <span
                  className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                    active
                      ? "border-emerald-600 dark:border-emerald-400"
                      : "border-slate-300 dark:border-slate-600"
                  }`}
                >
                  {active && (
                    <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  )}
                </span>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-slate-900 dark:text-white">
                    {cat.label}
                  </div>
                  <div className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                    {cat.subtitle}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Runner Details */}
      <div className="space-y-4 border-t border-slate-200/60 pt-5 dark:border-slate-800/60">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            {formData.category} Information
          </h2>
          <span className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-700 dark:text-emerald-300">
            Fee: {registrationFee}৳
          </span>
        </div>

        <InputField
          label="Mobile Number"
          name="mobileNumber"
          type="tel"
          value={formData.mobileNumber}
          onChange={onChange}
          placeholder="017XXXXXXXX (auto-fills if in Blood Bank)"
          icon={Phone}
          required
        />

        {lookupStatus === "checking" && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
            <span>Checking existing Blood Bank records...</span>
          </div>
        )}

        {lookupStatus === "found" && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-300">
            <span>
              Matched an existing Blood Bank record — your available details
              were auto-filled.
            </span>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <InputField
            label="Name"
            name="name"
            value={formData.name}
            onChange={onChange}
            placeholder="Your full name"
            icon={User}
            required
          />
          <SelectField
            label="Blood Group (Optional)"
            name="bloodGroup"
            value={formData.bloodGroup}
            onChange={onChange}
            options={BLOOD_GROUP_OPTIONS}
            placeholder="Select Blood Group"
            icon={Droplet}
          />
        </div>

        {/* Gender Radio */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Gender &amp; Race Category <span className="text-rose-500">*</span>
          </label>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {genderOptions.map((g) => {
              const active = formData.gender === g.value;
              return (
                <button
                  key={g.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, gender: g.value }))
                  }
                  className={`flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all ${
                    active
                      ? g.activeCard
                      : "border-slate-200/70 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                        active
                          ? g.radioRing
                          : "border-slate-300 dark:border-slate-600"
                      }`}
                    >
                      {active && (
                        <span
                          className={`h-2 w-2 rounded-full ${g.radioDot}`}
                        />
                      )}
                    </span>
                    <div className="flex items-center justify-center gap-3">
                      <div className="text-xs font-bold text-slate-900 dark:text-white">
                        {g.value}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {g.meta}
                      </div>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      active
                        ? g.badge
                        : "bg-slate-200/70 text-slate-600 dark:bg-slate-700/70 dark:text-slate-300"
                    }`}
                  >
                    {g.distance}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* T-Shirt Size Radio */}
        <div>
          <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
            T-Shirt Size <span className="text-rose-500">*</span>
          </label>
          <div
            role="radiogroup"
            aria-label="T-Shirt Size"
            className="flex flex-wrap gap-2.5"
          >
            {T_SHIRT_SIZES.map((size) => {
              const active = formData.tShirtSize === size;
              return (
                <button
                  key={size}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() =>
                    setFormData((prev) => ({ ...prev, tShirtSize: size }))
                  }
                  className={`flex items-center gap-2 rounded-xl border px-4 py-2.5 text-xs font-bold transition-all ${
                    active
                      ? "border-emerald-500/60 bg-emerald-50/80 text-emerald-700 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                      : "border-slate-200/70 bg-slate-50/60 text-slate-700 hover:bg-slate-100/70 dark:border-slate-800/60 dark:bg-slate-800/40 dark:text-slate-200 dark:hover:bg-slate-800/70"
                  }`}
                >
                  <span
                    className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border-2 transition-colors ${
                      active
                        ? "border-emerald-600 dark:border-emerald-400"
                        : "border-slate-300 dark:border-slate-600"
                    }`}
                  >
                    {active && (
                      <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                    )}
                  </span>
                  <span>{size}</span>
                </button>
              );
            })}
          </div>
        </div>

        <InputField
          label="Email [For e-Certificate & Profile]"
          name="email"
          type="email"
          value={formData.email}
          onChange={onChange}
          placeholder="you@example.com"
          icon={Mail}
          required
        />

        {isStudent && (
          <InputField
            label={
              isStudent ? "Academin Institution" : "Designation / Occupation"
            }
            name="institutionOrOccupation"
            value={formData.institutionOrOccupation}
            onChange={onChange}
            placeholder={
              isStudent
                ? "e.g., Rowmari C.G. Zaman High School"
                : "e.g., Teacher / Banker / Advisor"
            }
            icon={isStudent ? Building2 : Briefcase}
            required
          />
        )}

        <InputField
          label="Present Address"
          name="presentAddress"
          value={formData.presentAddress}
          onChange={onChange}
          placeholder="e.g., Rowmari, Kurigram"
          icon={MapPin}
          required
        />
      </div>
    </>
  );
};

export default MarathonRunnerFields;
