import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  User,
  Phone,
  Droplet,
  GraduationCap,
  MapPin,
  Home,
  CheckCircle2,
  Clock,
  XCircle,
  AlertCircle,
  Save,
  Loader2,
  HeartHandshake,
  Calendar,
  Plus,
  Lock,
  Trash2,
  ChevronDown,
  SlidersHorizontal,
  ImagePlus,
  X,
  Pencil,
  Award,
  Languages,
  Download,
  RefreshCw,
} from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import { API_ENDPOINTS } from "../../../config/api";
import { InputField, SelectField } from "../../../Components/shared/FormFields";
import { uploadToImgBB } from "../../../utils/uploadImage";
import logo from "../../../assets/logo.png";
import {
  DONATION_TAGLINES,
  exportCanvasToJpegFile,
  loadImageForFrame,
  renderDonationFrame,
} from "./renderDonationFrame";

/* -------------------------------------------------------------------------- */
/*  Constants & helpers                                                       */
/* -------------------------------------------------------------------------- */

const BLOOD_GROUP_OPTIONS = [
  "A(+)ve",
  "A(-)ve",
  "B(+)ve",
  "B(-)ve",
  "O(+)ve",
  "O(-)ve",
  "AB(+)ve",
  "AB(-)ve",
];

const MILESTONES = [1, 5, 10, 15, 20, 25, 30];

const normalizeBloodGroup = (raw) => {
  if (!raw) return "";
  const compact = String(raw)
    .replace(/[()\sve]/gi, "")
    .toLowerCase();
  return (
    BLOOD_GROUP_OPTIONS.find(
      (opt) => opt.replace(/[()\sve]/gi, "").toLowerCase() === compact,
    ) || raw
  );
};

// "A(+)ve" -> "A+"
const shortBloodGroup = (raw) => {
  if (!raw) return "";
  return String(raw).replace(/\(([+-])\)ve/i, "$1");
};

const getInitials = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

const todayISO = () => new Date().toISOString().split("T")[0];

const getEligibilityInfo = (lastDonationDate, locale) => {
  if (!lastDonationDate) return null;
  const lastDate = new Date(lastDonationDate);
  if (Number.isNaN(lastDate.getTime())) return null;

  const eligibleDate = new Date(lastDate);
  eligibleDate.setMonth(eligibleDate.getMonth() + 4);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eligibleMidnight = new Date(eligibleDate);
  eligibleMidnight.setHours(0, 0, 0, 0);

  const DAY = 1000 * 60 * 60 * 24;
  const daysRemaining = Math.ceil(
    (eligibleMidnight.getTime() - today.getTime()) / DAY,
  );

  const lastMidnight = new Date(lastDate);
  lastMidnight.setHours(0, 0, 0, 0);
  const totalWindowDays = Math.max(
    1,
    Math.ceil((eligibleMidnight.getTime() - lastMidnight.getTime()) / DAY),
  );
  const elapsedDays = Math.max(0, totalWindowDays - Math.max(0, daysRemaining));
  const progressPercent = Math.min(
    100,
    Math.round((elapsedDays / totalWindowDays) * 100),
  );

  const fmt = { year: "numeric", month: "short", day: "numeric" };
  return {
    isEligible: daysRemaining <= 0,
    daysRemaining: Math.max(0, daysRemaining),
    progressPercent,
    eligibleDateLabel: eligibleDate.toLocaleDateString(locale, fmt),
    lastDateLabel: lastDate.toLocaleDateString(locale, fmt),
  };
};

const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2800,
  timerProgressBar: true,
});

/* -------------------------------------------------------------------------- */
/*  Translations                                                              */
/* -------------------------------------------------------------------------- */

const T = {
  en: {
    tabProfile: "Profile",
    tabTracker: "Donation tracker",
    language: "বাংলা",
    status: {
      approved: {
        label: "Approved",
        desc: "Verified by an RSWA administrator.",
      },
      pending: {
        label: "Pending approval",
        desc: "Submitted and waiting for admin review.",
      },
      rejected: {
        label: "Needs changes",
        desc: "An admin asked for corrections. Review your details and submit again.",
      },
      incomplete: {
        label: "Incomplete",
        desc: "Fill in your details and submit for approval.",
      },
    },
    completeness: (done, total) => `${done} of ${total} fields complete`,
    sectionContact: "Contact",
    sectionBlood: "Blood and education",
    sectionAddress: "Address",
    accountEmail: "Account email",
    phone: "Phone number",
    fullName: "Full name",
    fullNamePh: "Your full name",
    bloodGroup: "Blood group",
    bloodGroupPh: "Select blood group",
    sscBatch: "SSC batch",
    sscBatchPh: "e.g. 2019",
    presentAddress: "Present address",
    presentAddressPh: "e.g. Dhaka / Rowmari",
    permanentAddress: "Permanent address",
    permanentAddressPh: "e.g. Rowmari, Kurigram",
    lookupChecking: "Checking Blood Bank records",
    lookupFound:
      "We found a Blood Bank record for this number and filled in your details. Please review them before submitting.",
    showInBloodBank: "Show my info in the public Blood Bank",
    showInBloodBankDesc:
      "Once an admin approves your profile, your name, blood group, phone, SSC batch and addresses appear on the public Blood Bank page.",
    saveProfile: "Save and request approval",
    submitting: "Submitting…",
    profileSavedTitle: "Profile submitted",
    profileSavedText: "An admin will review your changes.",
    profileErrTitle: "Couldn’t update profile",
    profileErrText: "Please check your details and try again.",

    trackerTitle: "My donation tracker",
    private: "Only visible to you",
    totalDonations: "Total donations",
    times: "times",
    lastDonation: "Last donation",
    noData: "No date yet",
    eligibility: "Eligibility",
    eligible: "Eligible",
    eligibleNow: "You can donate now",
    daysLeft: "days left",
    eligibleOn: (d) => `Eligible again on ${d}`,
    noDateYet: "Add a donation date to see when you can donate again",
    milestones: "Milestones",
    milestoneLabel: (n) => `${n}${n === 1 ? "st" : "th"} donation`,
    addDonation: "Log a donation",
    addDonationDesc: "Record a donation you just made.",
    addOlder: "Add an older donation instead",
    backToNew: "Log a new donation instead",
    olderDesc:
      "This saves the date to your list without changing your total count.",
    serial: "Donation number",
    serialHint: (n) => `Leave blank to use #${n}`,
    serialHintOlder: "Optional, e.g. 10",
    date: "Date",
    note: "Note (optional)",
    notePh: "e.g. hospital or city",
    photo: "Photo (optional)",
    photoDrop: "Drop a photo here or tap to choose",
    photoChange: "Change photo",
    addPhoto: "Add photo",
    photoRemove: "Remove photo",
    uploading: "Uploading photo…",
    submitNew: "Add donation",
    submitOlder: "Save date",
    addedTitle: "Donation added",
    addedText: "We’ll email you when you’re eligible again, 4 months from now.",
    addedOlderTitle: "Date saved",
    addedOlderText: "Added to your donation list.",
    addErrTitle: "Couldn’t add donation",
    retry: "Please try again.",
    historyTitle: "Donation history",
    historySub: (total, listed) =>
      `${listed} of ${total} donations have a saved date`,
    historyEmptyTitle: "No donations logged yet",
    historyEmptyText: "Log your first donation to start your history.",
    historyEmptyCta: "Log a donation",
    donationNo: (n) => `Donation #${n}`,
    unlisted: (n) => `Donations #1 to #${n} (no date saved)`,
    viewPhoto: "View photo",
    close: "Close",
    edit: "Edit",
    remove: "Remove",
    removeTitle: "Remove this donation?",
    removeText: "It will be deleted from your history.",
    removeConfirm: "Yes, remove",
    cancel: "Cancel",
    removedToast: "Donation removed",
    removeErrTitle: "Couldn’t remove donation",
    settings: "Edit total count and reminders",
    settingsCount: "Total donations",
    settingsLast: "Last donation date",
    settingsReminder:
      "Email me a reminder when I’m eligible again, 4 months after my last donation",
    save: "Save",
    saving: "Saving…",
    settingsSavedTitle: "Saved",
    settingsSavedText: "Your donation details are updated.",
    settingsErrTitle: "Couldn’t save",
    settingsErrText: "Your donation details weren’t saved.",
    editTitle: "Edit donation",
    updatedToast: "Donation updated",
    updateErrTitle: "Couldn’t update donation",
  },
  bn: {
    tabProfile: "প্রোফাইল",
    tabTracker: "রক্তদান ট্র্যাকার",
    language: "English",
    status: {
      approved: {
        label: "অনুমোদিত",
        desc: "RSWA অ্যাডমিন আপনার প্রোফাইল যাচাই করেছেন।",
      },
      pending: {
        label: "অনুমোদনের অপেক্ষায়",
        desc: "জমা দেওয়া হয়েছে, অ্যাডমিনের পর্যালোচনার অপেক্ষায়।",
      },
      rejected: {
        label: "সংশোধন প্রয়োজন",
        desc: "অ্যাডমিন কিছু সংশোধন চেয়েছেন। তথ্য দেখে আবার জমা দিন।",
      },
      incomplete: {
        label: "অসম্পূর্ণ",
        desc: "আপনার তথ্য পূরণ করে অনুমোদনের জন্য জমা দিন।",
      },
    },
    completeness: (done, total) =>
      `${total}টির মধ্যে ${done}টি তথ্য পূরণ হয়েছে`,
    sectionContact: "যোগাযোগ",
    sectionBlood: "রক্তের গ্রুপ ও শিক্ষা",
    sectionAddress: "ঠিকানা",
    accountEmail: "অ্যাকাউন্টের ইমেইল",
    phone: "ফোন নম্বর",
    fullName: "পুরো নাম",
    fullNamePh: "আপনার পুরো নাম",
    bloodGroup: "রক্তের গ্রুপ",
    bloodGroupPh: "রক্তের গ্রুপ বাছাই করুন",
    sscBatch: "এসএসসি ব্যাচ",
    sscBatchPh: "যেমন: ২০১৯",
    presentAddress: "বর্তমান ঠিকানা",
    presentAddressPh: "যেমন: ঢাকা / রৌমারী",
    permanentAddress: "স্থায়ী ঠিকানা",
    permanentAddressPh: "যেমন: রৌমারী, কুড়িগ্রাম",
    lookupChecking: "ব্লাড ব্যাংকের তথ্য খোঁজা হচ্ছে",
    lookupFound:
      "এই নম্বরে ব্লাড ব্যাংকের একটি তথ্য পাওয়া গেছে এবং আপনার তথ্য পূরণ করা হয়েছে। জমা দেওয়ার আগে দেখে নিন।",
    showInBloodBank: "পাবলিক ব্লাড ব্যাংকে আমার তথ্য দেখান",
    showInBloodBankDesc:
      "অ্যাডমিন অনুমোদন করলে আপনার নাম, রক্তের গ্রুপ, ফোন, এসএসসি ব্যাচ ও ঠিকানা পাবলিক ব্লাড ব্যাংক পেজে দেখা যাবে।",
    saveProfile: "সংরক্ষণ করে অনুমোদন চান",
    submitting: "জমা হচ্ছে…",
    profileSavedTitle: "প্রোফাইল জমা হয়েছে",
    profileSavedText: "অ্যাডমিন আপনার পরিবর্তন পর্যালোচনা করবেন।",
    profileErrTitle: "প্রোফাইল হালনাগাদ করা যায়নি",
    profileErrText: "তথ্য দেখে আবার চেষ্টা করুন।",

    trackerTitle: "আমার রক্তদান ট্র্যাকার",
    private: "শুধুমাত্র আপনি দেখতে পাবেন",
    totalDonations: "মোট রক্তদান",
    times: "বার",
    lastDonation: "সর্বশেষ রক্তদান",
    noData: "এখনো তারিখ নেই",
    eligibility: "রক্তদানের উপযুক্ততা",
    eligible: "উপযুক্ত",
    eligibleNow: "এখন রক্তদান করতে পারবেন",
    daysLeft: "দিন বাকি",
    eligibleOn: (d) => `${d} তারিখে আবার উপযুক্ত হবেন`,
    noDateYet: "কবে আবার রক্ত দিতে পারবেন তা দেখতে একটি তারিখ যোগ করুন",
    milestones: "মাইলফলক",
    milestoneLabel: (n) => `${n} তম রক্তদান`,
    addDonation: "রক্তদান এ্যাড করুন",
    addDonationDesc: "আপনি সদ্য যে রক্তদান করেছেন তা লিখে রাখুন।",
    addOlder: "আগের একটি রক্তদান যোগ করুন",
    backToNew: "নতুন রক্তদান যোগ করুন",
    olderDesc: "মোট সংখ্যা না বদলে তারিখটি আপনার তালিকায় সংরক্ষণ হবে।",
    serial: "রক্তদানের ক্রম",
    serialHint: (n) => `খালি রাখলে #${n} হবে`,
    serialHintOlder: "অপশনাল, যেমন: ১০",
    date: "তারিখ",
    note: "নোট (অপশনাল)",
    notePh: "চাইলে নোট লিখতে পারেন",
    photo: "ছবি (অপশনাল)",
    photoDrop: "ছবি এখানে ছাড়ুন অথবা ট্যাপ করে বাছাই করুন",
    photoChange: "ছবি পরিবর্তন করুন",
    addPhoto: "ছবি যোগ করুন",
    photoRemove: "ছবি সরান",
    uploading: "ছবি আপলোড হচ্ছে…",
    submitNew: "Save",
    submitOlder: "Save",
    addedTitle: "রক্তদান যোগ হয়েছে",
    addedText: "৪ মাস পর আবার উপযুক্ত হলে আপনাকে ইমেইলে জানানো হবে।",
    addedOlderTitle: "তারিখ সংরক্ষিত হয়েছে",
    addedOlderText: "আপনার তালিকায় যোগ করা হয়েছে।",
    addErrTitle: "রক্তদান যোগ করা যায়নি",
    retry: "অনুগ্রহ করে আবার চেষ্টা করুন।",
    historyTitle: "রক্তদানের ইতিহাস",
    historySub: (total, listed) =>
      `মোট ${total} বারের মধ্যে ${listed}টির তারিখ সংরক্ষিত`,
    historyEmptyTitle: "এখনো কোনো রক্তদান যোগ করা হয়নি",
    historyEmptyText: "ইতিহাস শুরু করতে আপনার প্রথম রক্তদান যোগ করুন।",
    historyEmptyCta: "রক্তদান যোগ করুন",
    donationNo: (n) => `${n} নম্বর রক্তদান`,
    unlisted: (n) => `#১ থেকে #${n} নম্বর রক্তদান (তারিখ নেই)`,
    viewPhoto: "ছবি দেখুন",
    close: "বন্ধ করুন",
    edit: "সম্পাদনা",
    remove: "সরান",
    removeTitle: "এই রক্তদান সরাবেন?",
    removeText: "এটি আপনার ইতিহাস থেকে মুছে যাবে।",
    removeConfirm: "হ্যাঁ, সরান",
    cancel: "বাতিল",
    removedToast: "রক্তদান সরানো হয়েছে",
    removeErrTitle: "রক্তদান সরানো যায়নি",
    settings: "মোট সংখ্যা ও রিমাইন্ডার পরিবর্তন করুন",
    settingsCount: "মোট রক্তদান",
    settingsLast: "সর্বশেষ রক্তদানের তারিখ",
    settingsReminder:
      "সর্বশেষ রক্তদানের ৪ মাস পর আবার উপযুক্ত হলে ইমেইলে রিমাইন্ডার পাঠান",
    save: "Save",
    saving: "সংরক্ষণ হচ্ছে…",
    settingsSavedTitle: "সংরক্ষিত হয়েছে",
    settingsSavedText: "আপনার রক্তদানের তথ্য হালনাগাদ হয়েছে।",
    settingsErrTitle: "সংরক্ষণ করা যায়নি",
    settingsErrText: "রক্তদানের তথ্য সংরক্ষণ হয়নি।",
    editTitle: "রক্তদান সম্পাদনা করুন",
    updatedToast: "তথ্য হালনাগাদ হয়েছে",
    updateErrTitle: "হালনাগাদ করা যায়নি",
  },
};

const STATUS_STYLES = {
  approved: {
    icon: CheckCircle2,
    pill: "bg-emerald-50 text-emerald-800 ring-emerald-600/20 dark:bg-emerald-950/50 dark:text-emerald-300 dark:ring-emerald-400/20",
  },
  pending: {
    icon: Clock,
    pill: "bg-amber-50 text-amber-800 ring-amber-600/20 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-400/20",
  },
  rejected: {
    icon: XCircle,
    pill: "bg-rose-50 text-rose-800 ring-rose-600/20 dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-400/20",
  },
  incomplete: {
    icon: AlertCircle,
    pill: "bg-slate-100 text-slate-700 ring-slate-500/20 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-400/20",
  },
};

/* -------------------------------------------------------------------------- */
/*  Small shared UI pieces (used by the tracker and modal so they match)      */
/* -------------------------------------------------------------------------- */

const inputClasses =
  "w-full rounded-xl border border-slate-300   px-4 py-3 min-h-12 text-base sm:text-sm text-slate-900 placeholder:text-slate-500 focus:border-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-500/20 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white dark:placeholder:text-slate-400";

const focusRing =
  "focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900";

const btnBase =
  "inline-flex min-h-12 select-none items-center justify-center gap-2 rounded-2xl px-6 py-3 text-base font-semibold transition-all duration-100 disabled:cursor-not-allowed disabled:opacity-60";

// Raised "key" button: gradient face, solid bottom edge, presses down on tap
const btnPrimary = `${btnBase} ${focusRing} bg-gradient-to-b from-rose-500 to-rose-600 text-white shadow-[0_4px_0_0_#9f1239,0_10px_18px_-6px_rgba(225,29,72,0.55)] hover:from-rose-500 hover:to-rose-700 active:translate-y-[3px] active:shadow-[0_1px_0_0_#9f1239,0_3px_8px_-4px_rgba(225,29,72,0.5)] disabled:shadow-none disabled:active:translate-y-0`;

const btnPrimaryCompact = btnPrimary
  .replace("min-h-12", "min-h-11")
  .replace("px-6 py-3 text-base", "px-4 py-2 text-sm");

const btnSecondary = `${btnBase} ${focusRing} border border-slate-300   text-slate-800 shadow-[0_3px_0_0_#cbd5e1] hover:bg-slate-50 active:translate-y-[2px] active:shadow-[0_1px_0_0_#cbd5e1] dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 dark:shadow-[0_3px_0_0_#0f172a] dark:hover:bg-slate-700`;

const PlainField = ({ id, label, hint, children }) => (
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

const SectionTitle = ({ children }) => (
  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
    {children}
  </h3>
);

const ProgressRing = ({ percent, eligible, hasData, label, sublabel }) => {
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

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

const ProfilePage = ({ defaultTab = "profile" }) => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const [lang, setLang] = useState(() => {
    try {
      return localStorage.getItem("profileLang") === "en" ? "en" : "bn";
    } catch {
      return "bn";
    }
  });
  const t = T[lang];
  const locale = lang === "bn" ? "bn-BD" : "en-GB";
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const toggleLang = () => {
    const next = lang === "bn" ? "en" : "bn";
    setLang(next);
    try {
      localStorage.setItem("profileLang", next);
    } catch {
      /* storage unavailable, ignore */
    }
  };

  const fmtDate = (value, month = "short") =>
    new Date(value).toLocaleDateString(locale, {
      year: "numeric",
      month,
      day: "numeric",
    });

  const [formData, setFormData] = useState({
    displayName: "",
    phone: "",
    bloodGroup: "",
    sscBatch: "",
    presentAddress: "",
    permanentAddress: "",
    showInBloodBank: true,
  });
  const [saving, setSaving] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [showTrackerSettings, setShowTrackerSettings] = useState(false);
  const [savingDonation, setSavingDonation] = useState(false);
  const [donationForm, setDonationForm] = useState({
    donationCount: 0,
    lastDonationDate: "",
    donationReminderOptIn: true,
  });
  const [newDonationSerial, setNewDonationSerial] = useState("");
  const [newDonationDate, setNewDonationDate] = useState(todayISO);
  const [newDonationNote, setNewDonationNote] = useState("");
  const [donationEntryMode, setDonationEntryMode] = useState("new"); // "new" | "backfill"
  const [newDonationPhotoFile, setNewDonationPhotoFile] = useState(null);
  const [newDonationPhotoPreview, setNewDonationPhotoPreview] = useState("");
  const [loadedPhotoImg, setLoadedPhotoImg] = useState(null);
  const [loadedLogoImg, setLoadedLogoImg] = useState(null);
  const [selectedTagline, setSelectedTagline] = useState(DONATION_TAGLINES[0]);
  const [isCustomTagline, setIsCustomTagline] = useState(false);
  const [customTagline, setCustomTagline] = useState("");
  const [convertingPhoto, setConvertingPhoto] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const photoInputRef = useRef(null);
  const frameCanvasRef = useRef(null);
  const addFormRef = useRef(null);
  const [highlightAdd, setHighlightAdd] = useState(false);
  const [editingDonation, setEditingDonation] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const editPhotoInputRef = useRef(null);
  const [lookupStatus, setLookupStatus] = useState("idle"); // "idle" | "checking" | "found" | "not_found"
  const lastCheckedPhoneRef = useRef("");
  const phoneEditedRef = useRef(false);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const {
    data: profile,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["myProfile", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}`,
      );
      return res?.data?.data || null;
    },
  });

  useEffect(() => {
    if (profile || user) {
      const initialPhone = profile?.phone || user?.phoneNumber || "";
      setFormData({
        displayName:
          profile?.displayName ||
          profile?.name ||
          user?.displayName ||
          user?.email?.split("@")[0] ||
          "",
        phone: initialPhone,
        bloodGroup: normalizeBloodGroup(profile?.bloodGroup) || "",
        sscBatch: profile?.sscBatch || "",
        presentAddress: profile?.presentAddress || "",
        permanentAddress: profile?.permanentAddress || "",
        showInBloodBank: profile?.showInBloodBank ?? true,
      });
      lastCheckedPhoneRef.current = profile?.phone || "";
      phoneEditedRef.current = Boolean(!profile?.phone && user?.phoneNumber);
      setLookupStatus("idle");
      setDonationForm({
        donationCount: profile?.donationCount ?? 0,
        lastDonationDate: profile?.lastDonationDate
          ? String(profile.lastDonationDate).split("T")[0]
          : "",
        donationReminderOptIn: profile?.donationReminderOptIn ?? true,
      });
    }
  }, [profile, user]);

  // Phone -> Blood Bank record lookup
  useEffect(() => {
    if (!phoneEditedRef.current) return;

    const trimmedPhone = formData.phone.trim();
    const digits = trimmedPhone.replace(/\D/g, "");

    if (digits.length < 11) {
      setLookupStatus("idle");
      return;
    }

    if (trimmedPhone === lastCheckedPhoneRef.current) return;

    const timer = setTimeout(async () => {
      setLookupStatus("checking");
      lastCheckedPhoneRef.current = trimmedPhone;
      try {
        const res = await axiosSecure.get(
          `${API_ENDPOINTS.BLOOD_GROUP}/lookup-phone`,
          { params: { phone: trimmedPhone } },
        );
        const matched = res?.data?.data;
        if (matched) {
          setFormData((prev) => ({
            ...prev,
            displayName: matched.Name?.trim() || prev.displayName,
            bloodGroup:
              normalizeBloodGroup(matched.Blood_Group) || prev.bloodGroup,
            sscBatch: matched.SSC_Batch?.trim() || prev.sscBatch,
            presentAddress:
              matched.Present_Address?.trim() ||
              matched.present_address?.trim() ||
              prev.presentAddress,
            permanentAddress:
              matched.Permanent_Address?.trim() ||
              matched.permanent_address?.trim() ||
              prev.permanentAddress,
          }));
          setLookupStatus("found");
        } else {
          setLookupStatus("not_found");
        }
      } catch (err) {
        console.error("Blood donor phone lookup error:", err);
        setLookupStatus("idle");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.phone, axiosSecure]);

  // Close the edit sheet with Escape and lock background scroll while open
  useEffect(() => {
    if (!editingDonation) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeEditDonationModal();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(editingDonation)]);

  /* ------------------------------ Profile form ----------------------------- */

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "phone") {
      phoneEditedRef.current = true;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.email) return;

    setSaving(true);
    try {
      await axiosSecure.put(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}`,
        {
          displayName: formData.displayName.trim(),
          name: formData.displayName.trim(),
          phone: formData.phone.trim(),
          bloodGroup: formData.bloodGroup,
          sscBatch: formData.sscBatch.trim(),
          presentAddress: formData.presentAddress.trim(),
          permanentAddress: formData.permanentAddress.trim(),
          showInBloodBank: formData.showInBloodBank,
        },
      );
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({
        icon: "success",
        title: t.profileSavedTitle,
        text: t.profileSavedText,
      });
    } catch (err) {
      console.error("Profile update error:", err);
      Swal.fire({
        icon: "error",
        title: t.profileErrTitle,
        text: err.response?.data?.message || t.profileErrText,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSaving(false);
    }
  };

  /* ----------------------------- Derived values ---------------------------- */

  const statusKey = STATUS_STYLES[profile?.profileStatus]
    ? profile.profileStatus
    : "incomplete";
  const statusStyle = STATUS_STYLES[statusKey];
  const statusText = t.status[statusKey];
  const StatusIcon = statusStyle.icon;

  const completenessFields = [
    formData.displayName,
    formData.phone,
    formData.bloodGroup,
    formData.sscBatch,
    formData.presentAddress,
    formData.permanentAddress,
  ];
  const completeDone = completenessFields.filter((v) =>
    String(v).trim(),
  ).length;
  const completePercent = Math.round(
    (completeDone / completenessFields.length) * 100,
  );

  const eligibility = getEligibilityInfo(profile?.lastDonationDate, locale);
  const totalDonations = profile?.donationCount ?? 0;

  const donationHistory = (
    Array.isArray(profile?.donationHistory) ? profile.donationHistory : []
  )
    .slice()
    .sort((a, b) => {
      const aSerial =
        typeof a.serialNumber === "number" ? a.serialNumber : -Infinity;
      const bSerial =
        typeof b.serialNumber === "number" ? b.serialNumber : -Infinity;
      if (bSerial !== aSerial) return bSerial - aSerial;
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
  const unlistedDonations = Math.max(
    0,
    totalDonations - donationHistory.length,
  );

  /* ------------------------------ Tracker actions -------------------------- */

  const handleSaveDonationTracker = async (e) => {
    e.preventDefault();
    if (!user?.email) return;

    setSavingDonation(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          donationCount: Math.max(0, Number(donationForm.donationCount) || 0),
          lastDonationDate: donationForm.lastDonationDate || null,
          donationReminderOptIn: Boolean(donationForm.donationReminderOptIn),
        },
      );
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({
        icon: "success",
        title: t.settingsSavedTitle,
        text: t.settingsSavedText,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.settingsErrTitle,
        text: err.response?.data?.message || t.settingsErrText,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const setNewPhoto = async (file) => {
    if (!file) return;
    const isImage =
      file.type?.startsWith("image/") || /\.hei[cf]$/i.test(file.name || "");
    if (!isImage) return;

    let processedFile = file;
    if (/image\/hei[cf]/i.test(file.type || "") || /\.hei[cf]$/i.test(file.name || "")) {
      setConvertingPhoto(true);
      try {
        const heic2anyModule = await import("heic2any");
        const heic2any = heic2anyModule.default || heic2anyModule;
        const converted = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.85,
        });
        const convertedBlob = Array.isArray(converted) ? converted[0] : converted;
        const safeName = (file.name || "donation-photo.heic").replace(
          /\.hei[cf]$/i,
          ".jpg",
        );
        processedFile = new File([convertedBlob], safeName, {
          type: "image/jpeg",
        });
      } catch (err) {
        console.error("HEIC conversion error:", err);
        Swal.fire({
          icon: "error",
          title: t.addErrTitle,
          text: "Could not convert iPhone HEIC photo. Please try JPG or PNG.",
          confirmButtonColor: "#e11d48",
        });
        setConvertingPhoto(false);
        return;
      } finally {
        setConvertingPhoto(false);
      }
    }

    if (newDonationPhotoPreview) URL.revokeObjectURL(newDonationPhotoPreview);
    const previewUrl = URL.createObjectURL(processedFile);
    setNewDonationPhotoFile(processedFile);
    setNewDonationPhotoPreview(previewUrl);

    const img = await loadImageForFrame(previewUrl);
    setLoadedPhotoImg(img);
  };

  useEffect(() => {
    let active = true;
    loadImageForFrame(logo).then((img) => {
      if (active) setLoadedLogoImg(img);
    });
    return () => {
      active = false;
    };
  }, []);

  const resolvedFrameSerial = (() => {
    const parsed = Number(newDonationSerial);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return donationEntryMode === "new" ? totalDonations + 1 : "";
  })();

  const activeFrameTagline = isCustomTagline
    ? customTagline.trim() || DONATION_TAGLINES[0]
    : selectedTagline;

  useEffect(() => {
    if (!loadedPhotoImg || !frameCanvasRef.current) return;
    let cancelled = false;

    const draw = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {});
      }
      if (cancelled || !frameCanvasRef.current) return;
      renderDonationFrame(frameCanvasRef.current, {
        photoImg: loadedPhotoImg,
        logoImg: loadedLogoImg,
        serialNumber: resolvedFrameSerial,
        dateISO: newDonationDate,
        tagline: activeFrameTagline,
        maxSide: 1280,
      });
    };

    draw();
    return () => {
      cancelled = true;
    };
  }, [
    loadedPhotoImg,
    loadedLogoImg,
    resolvedFrameSerial,
    newDonationDate,
    activeFrameTagline,
  ]);

  const handleDownloadFramedPhoto = () => {
    const canvas = frameCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `rswa-blood-donation-${resolvedFrameSerial || "frame"}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.85);
    link.click();
  };

  const handlePhotoSelect = (e) => setNewPhoto(e.target.files?.[0]);

  const handlePhotoDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    setNewPhoto(e.dataTransfer.files?.[0]);
  };

  const clearSelectedPhoto = () => {
    setNewDonationPhotoFile(null);
    setLoadedPhotoImg(null);
    if (newDonationPhotoPreview) {
      URL.revokeObjectURL(newDonationPhotoPreview);
    }
    setNewDonationPhotoPreview("");
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const handleLogNewDonation = async (e) => {
    e?.preventDefault();
    if (!user?.email || !newDonationDate) return;

    setSavingDonation(true);
    try {
      let photoUrl;
      if (newDonationPhotoFile) {
        setUploadingPhoto(true);
        let fileToUpload = newDonationPhotoFile;
        if (frameCanvasRef.current && loadedPhotoImg) {
          fileToUpload = await exportCanvasToJpegFile(
            frameCanvasRef.current,
            `rswa-blood-donation-${resolvedFrameSerial || "photo"}.jpg`,
            0.72,
          );
        }
        photoUrl = await uploadToImgBB(fileToUpload);
        setUploadingPhoto(false);
      }

      const isNew = donationEntryMode === "new";
      const parsedSerial = Number(newDonationSerial);
      const serialNumber =
        Number.isFinite(parsedSerial) && parsedSerial > 0
          ? parsedSerial
          : isNew
            ? totalDonations + 1
            : undefined;

      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          newDonation: {
            serialNumber,
            date: newDonationDate,
            note: newDonationNote.trim() || undefined,
            photoUrl: photoUrl || undefined,
          },
          incrementCount: isNew,
          donationReminderOptIn: Boolean(donationForm.donationReminderOptIn),
        },
      );
      setNewDonationSerial("");
      setNewDonationNote("");
      clearSelectedPhoto();
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({
        icon: "success",
        title: isNew ? t.addedTitle : t.addedOlderTitle,
        text: isNew ? t.addedText : t.addedOlderText,
        timer: 4000,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.addErrTitle,
        text: err.response?.data?.message || t.retry,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setUploadingPhoto(false);
      setSavingDonation(false);
    }
  };

  const handleRemoveHistoryItem = async (indexToRemove) => {
    if (!user?.email) return;

    const confirm = await Swal.fire({
      icon: "warning",
      title: t.removeTitle,
      text: t.removeText,
      showCancelButton: true,
      confirmButtonText: t.removeConfirm,
      cancelButtonText: t.cancel,
      confirmButtonColor: "#e11d48",
      reverseButtons: true,
    });
    if (!confirm.isConfirmed) return;

    const nextHistory = donationHistory.filter(
      (_, idx) => idx !== indexToRemove,
    );

    setSavingDonation(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        { donationHistory: nextHistory },
      );
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({ icon: "success", title: t.removedToast });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.removeErrTitle,
        text: err.response?.data?.message || t.retry,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const openEditDonationModal = (item, idx) => {
    setEditingDonation({
      index: idx,
      serialNumber:
        typeof item.serialNumber === "number" ? String(item.serialNumber) : "",
      date: item.date ? String(item.date).split("T")[0] : "",
      note: item.note || "",
      photoUrl: item.photoUrl || "",
      photoFile: null,
      photoPreview: item.photoUrl || "",
    });
  };

  function closeEditDonationModal() {
    setEditingDonation((prev) => {
      if (prev?.photoFile && prev?.photoPreview) {
        URL.revokeObjectURL(prev.photoPreview);
      }
      return null;
    });
  }

  const handleEditPhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditingDonation((prev) => {
      if (!prev) return prev;
      if (prev.photoFile && prev.photoPreview) {
        URL.revokeObjectURL(prev.photoPreview);
      }
      return {
        ...prev,
        photoFile: file,
        photoPreview: URL.createObjectURL(file),
      };
    });
  };

  const handleSaveEditedDonation = async (e) => {
    e.preventDefault();
    if (!user?.email || !editingDonation || !editingDonation.date) return;

    setSavingEdit(true);
    try {
      let finalPhotoUrl = editingDonation.photoUrl || undefined;
      if (editingDonation.photoFile) {
        finalPhotoUrl = await uploadToImgBB(editingDonation.photoFile);
      }

      const parsedSerial = Number(editingDonation.serialNumber);
      const updatedEntry = {
        serialNumber:
          Number.isFinite(parsedSerial) && parsedSerial > 0
            ? parsedSerial
            : undefined,
        date: editingDonation.date,
        note: editingDonation.note.trim() || undefined,
        photoUrl: finalPhotoUrl,
      };

      const nextHistory = donationHistory.map((item, idx) =>
        idx === editingDonation.index ? updatedEntry : item,
      );

      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        { donationHistory: nextHistory },
      );
      closeEditDonationModal();
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({ icon: "success", title: t.updatedToast });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.updateErrTitle,
        text: err.response?.data?.message || t.retry,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const scrollToAddForm = () => {
    addFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setHighlightAdd(true);
    setTimeout(() => setHighlightAdd(false), 1600);
  };

  /* -------------------------------- Loading -------------------------------- */

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4" aria-busy="true">
        <div className="h-11 w-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-36 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-48 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const cardClasses =
    "rounded-3xl border border-slate-200   p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-7";

  const isNewMode = donationEntryMode === "new";

  /* --------------------------------- Render -------------------------------- */

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      {/* Tab switcher + language toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Profile sections"
          className="flex w-full rounded-2xl bg-slate-100 p-1 dark:bg-slate-800 sm:inline-flex sm:w-auto"
        >
          {[
            { id: "profile", label: t.tabProfile, icon: User },
            { id: "donation", label: t.tabTracker, icon: HeartHandshake },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-[0.97] ${
                activeTab === id
                  ? "  text-rose-700 shadow-sm dark:bg-slate-900 dark:text-rose-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={toggleLang}
          className={`${btnSecondary} !min-h-11 !px-4 !py-2 !text-sm`}
        >
          <Languages className="h-4 w-4" aria-hidden="true" />
          {t.language}
        </button>
      </div>

      {/* ============================ PROFILE TAB ============================ */}
      {activeTab === "profile" && (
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

            {/* Profile verification description disabled for now
            <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
              {statusText.desc}
            </p>
            */}

            <div className="mt-4">
              <div className="mb-1.5 flex items-center justify-between text-xs font-medium text-slate-600 dark:text-slate-400">
                <span>
                  {t.completeness(
                    nf.format(completeDone),
                    nf.format(completenessFields.length),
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
      )}

      {/* =========================== DONATION TAB =========================== */}
      {activeTab === "donation" && (
        <div className="space-y-5">
          {/* Hero: eligibility ring + stats */}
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

          {/* Add donation */}
          <section
            ref={addFormRef}
            className={`${cardClasses} scroll-mt-4 transition-shadow duration-500 ${
              highlightAdd
                ? "ring-2 ring-rose-500 ring-offset-2 dark:ring-offset-slate-950"
                : ""
            }`}
          >
            <div className="mb-4">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {isNewMode
                  ? lang === "bn"
                    ? "নতুন রক্তদান এ্যাড করুন"
                    : "Log a new donation"
                  : lang === "bn"
                    ? "পুরানো রক্তদান যোগ করুন"
                    : "Add an older donation"}
              </h3>
              <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">
                {isNewMode ? t.addDonationDesc : t.olderDesc}
              </p>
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
                    ? "bg-white shadow-sm ring-1 ring-rose-500/30 dark:!bg-slate-900"
                    : "text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:!bg-slate-900/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      isNewMode
                        ? "text-rose-700 dark:text-rose-300"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {lang === "bn" ? "নতুন রক্তদান" : "New donation"}
                  </span>
                  {isNewMode && (
                    <span className="h-2 w-2 rounded-full bg-rose-600 dark:bg-rose-400" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === "bn"
                    ? "মোট রক্তদান +১ বাড়বে"
                    : "Adds +1 to total count"}
                </p>
              </button>

              <button
                type="button"
                role="tab"
                aria-selected={!isNewMode}
                onClick={() => setDonationEntryMode("backfill")}
                className={`rounded-xl px-3.5 py-2.5 text-left transition-all ${
                  !isNewMode
                    ? "bg-white shadow-sm ring-1 ring-emerald-500/30 dark:!bg-slate-900"
                    : "text-slate-600 hover:bg-white/60 dark:text-slate-300 dark:hover:!bg-slate-900/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-xs font-bold ${
                      !isNewMode
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-slate-700 dark:text-slate-200"
                    }`}
                  >
                    {lang === "bn" ? "পুরানো রেকর্ড" : "Older record"}
                  </span>
                  {!isNewMode && (
                    <span className="h-2 w-2 rounded-full bg-emerald-600 dark:bg-emerald-400" />
                  )}
                </div>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  {lang === "bn"
                    ? "মোট সংখ্যা অপরিবর্তিত থাকবে"
                    : "Keeps total count unchanged"}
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
                    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 p-2 dark:border-slate-700 dark:bg-slate-800/60">
                      <canvas
                        ref={frameCanvasRef}
                        className="mx-auto block max-h-[420px] w-auto max-w-full rounded-xl shadow-sm"
                      />
                    </div>

                    {/* Action Buttons Below Preview */}
                    <div className="flex flex-wrap items-center justify-center gap-2">
                      <button
                        type="button"
                        onClick={() => photoInputRef.current?.click()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
                      >
                        <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === "bn" ? "পরিবর্তন" : "Change"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={handleDownloadFramedPhoto}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-700 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
                      >
                        <Download className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === "bn" ? "ডাউনলোড" : "Download"}</span>
                      </button>
                      <button
                        type="button"
                        onClick={clearSelectedPhoto}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50/70 px-3.5 py-2 text-xs font-semibold text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-300 dark:hover:bg-rose-900/60"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{lang === "bn" ? "সরান" : "Remove"}</span>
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
                    className={`flex w-full flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed px-4 py-7 text-sm font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 disabled:opacity-60 ${
                      dragOver
                        ? "border-rose-500 bg-rose-50 text-rose-700 dark:bg-rose-950/30 dark:text-rose-300"
                        : "border-slate-300 text-slate-600 hover:border-rose-400 hover:bg-rose-50/50 dark:border-slate-700 dark:text-slate-400 dark:hover:bg-rose-950/20"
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
                  className={`${btnPrimary} w-full sm:w-auto`}
                >
                  {savingDonation ? (
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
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

          {/* History timeline */}
          <section className={cardClasses}>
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
                    typeof item.serialNumber === "number" &&
                    item.serialNumber > 0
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
                                className="flex h-11 w-11 items-center justify-center rounded-xl text-rose-600 transition-colors hover:  focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-95 dark:text-rose-300 dark:hover:bg-slate-800"
                              >
                                <ImagePlus
                                  className="h-5 w-5"
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => openEditDonationModal(item, idx)}
                              aria-label={`${t.edit}: ${t.donationNo(nf.format(milestoneNum))}`}
                              className="flex h-11 w-11 items-center justify-center rounded-xl text-slate-500 transition-colors hover:  hover:text-slate-900 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-95 dark:hover:bg-slate-800 dark:hover:text-slate-100"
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
                      className="absolute -left-[31px] top-4 h-3 w-3 rounded-full border-2 border-slate-300   ring-4 ring-white dark:border-slate-600 dark:bg-slate-900 dark:ring-slate-900"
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

          {/* Collapsible settings */}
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
                      <Loader2
                        className="h-4 w-4 animate-spin"
                        aria-hidden="true"
                      />
                    ) : (
                      <Save className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{savingDonation ? t.saving : t.save}</span>
                  </button>
                </div>
              </form>
            )}
          </section>
        </div>
      )}

      {/* ====================== EDIT DONATION (bottom sheet) ===================== */}
      {editingDonation && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4"
          onClick={closeEditDonationModal}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="edit-donation-title"
            className="max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl border border-slate-200   text-slate-900 shadow-2xl dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 sm:rounded-3xl"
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
                    <Loader2
                      className="h-4 w-4 animate-spin"
                      aria-hidden="true"
                    />
                  ) : (
                    <Save className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{savingEdit ? t.saving : t.save}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
