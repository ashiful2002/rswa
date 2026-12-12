import Swal from "sweetalert2";
import { CheckCircle2, Clock, XCircle, AlertCircle } from "lucide-react";

export const BLOOD_GROUP_OPTIONS = [
  "A(+)ve",
  "A(-)ve",
  "B(+)ve",
  "B(-)ve",
  "O(+)ve",
  "O(-)ve",
  "AB(+)ve",
  "AB(-)ve",
];

export const MILESTONES = [1, 5, 10, 15, 20, 25, 30];

export const normalizeBloodGroup = (raw) => {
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
export const shortBloodGroup = (raw) => {
  if (!raw) return "";
  return String(raw).replace(/\(([+-])\)ve/i, "$1");
};

export const getInitials = (name) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};

export const todayISO = () => new Date().toISOString().split("T")[0];

export const getEligibilityInfo = (lastDonationDate, locale) => {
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

export const Toast = Swal.mixin({
  toast: true,
  position: "top-end",
  showConfirmButton: false,
  timer: 2800,
  timerProgressBar: true,
});

export const T = {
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
    submitNew: "সংরক্ষণ করুন",
    submitOlder: "সংরক্ষণ করুন",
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

export const STATUS_STYLES = {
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
