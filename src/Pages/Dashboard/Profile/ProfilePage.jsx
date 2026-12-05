import { useEffect, useRef, useState } from "react";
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
  Sparkles,
  HeartHandshake,
  Calendar,
  Plus,
  Lock,
  Trash2,
  ChevronDown,
  SlidersHorizontal,
  ImagePlus,
  X,
} from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import { API_ENDPOINTS } from "../../../config/api";
import { InputField, SelectField } from "../../../Components/shared/FormFields";
import { uploadToImgBB } from "../../../utils/uploadImage";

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

const getEligibilityInfo = (lastDonationDate) => {
  if (!lastDonationDate) return null;
  const lastDate = new Date(lastDonationDate);
  if (Number.isNaN(lastDate.getTime())) return null;

  const eligibleDate = new Date(lastDate);
  eligibleDate.setMonth(eligibleDate.getMonth() + 4);

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const eligibleMidnight = new Date(eligibleDate);
  eligibleMidnight.setHours(0, 0, 0, 0);

  const diffMs = eligibleMidnight.getTime() - today.getTime();
  const daysRemaining = Math.ceil(diffMs / (1000 * 60 * 60 * 24));

  const lastMidnight = new Date(lastDate);
  lastMidnight.setHours(0, 0, 0, 0);
  const totalWindowDays = Math.max(
    1,
    Math.ceil(
      (eligibleMidnight.getTime() - lastMidnight.getTime()) /
        (1000 * 60 * 60 * 24),
    ),
  );
  const elapsedDays = Math.max(0, totalWindowDays - Math.max(0, daysRemaining));
  const progressPercent = Math.min(
    100,
    Math.round((elapsedDays / totalWindowDays) * 100),
  );

  return {
    isEligible: daysRemaining <= 0,
    daysRemaining: Math.max(0, daysRemaining),
    progressPercent,
    eligibleDateLabel: eligibleDate.toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    lastDateLabel: lastDate.toLocaleDateString("bn-BD", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
  };
};

const STATUS_CONFIG = {
  approved: {
    label: "Profile Approved",
    desc: "Your profile has been verified and approved by an RSWA administrator.",
    icon: CheckCircle2,
    classes:
      "border-emerald-500/25 bg-emerald-50/70 text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-300",
  },
  pending: {
    label: "Pending Admin Approval",
    desc: "Your profile update has been submitted and is waiting for admin review.",
    icon: Clock,
    classes:
      "border-amber-500/25 bg-amber-50/70 text-amber-800 dark:border-amber-500/20 dark:bg-amber-950/40 dark:text-amber-300",
  },
  rejected: {
    label: "Needs Attention (Rejected)",
    desc: "An admin requested corrections. Please review your details and submit again.",
    icon: XCircle,
    classes:
      "border-rose-500/25 bg-rose-50/70 text-rose-800 dark:border-rose-500/20 dark:bg-rose-950/40 dark:text-rose-300",
  },
  incomplete: {
    label: "Complete Your Profile",
    desc: "Fill in your basic information below and submit for admin approval.",
    icon: AlertCircle,
    classes:
      "border-slate-200/80 bg-slate-50/80 text-slate-700 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300",
  },
};

const ProfilePage = ({ defaultTab = "profile" }) => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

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
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [showTrackerSettings, setShowTrackerSettings] = useState(false);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);
  const [savingDonation, setSavingDonation] = useState(false);
  const [donationForm, setDonationForm] = useState({
    donationCount: 0,
    lastDonationDate: "",
    donationReminderOptIn: true,
  });
  const [newDonationSerial, setNewDonationSerial] = useState("");
  const [newDonationDate, setNewDonationDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [newDonationNote, setNewDonationNote] = useState("");
  const [donationEntryMode, setDonationEntryMode] = useState("new"); // "new" | "backfill"
  const [newDonationPhotoFile, setNewDonationPhotoFile] = useState(null);
  const [newDonationPhotoPreview, setNewDonationPhotoPreview] = useState("");
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef(null);
  const [lookupStatus, setLookupStatus] = useState("idle"); // "idle" | "checking" | "found" | "not_found"
  const lastCheckedPhoneRef = useRef("");
  const phoneEditedRef = useRef(false);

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
      Swal.fire({
        icon: "success",
        title: "Profile Submitted!",
        text: "Your profile has been updated and is pending admin approval.",
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      console.error("Profile update error:", err);
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text: err.response?.data?.message || "Could not update profile.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSaving(false);
    }
  };

  const statusKey = profile?.profileStatus || "incomplete";
  const statusInfo = STATUS_CONFIG[statusKey] || STATUS_CONFIG.incomplete;
  const StatusIcon = statusInfo.icon;
  const eligibility = getEligibilityInfo(profile?.lastDonationDate);
  const donationHistory = Array.isArray(profile?.donationHistory)
    ? profile.donationHistory
    : [];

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
      Swal.fire({
        icon: "success",
        title: "তথ্য সংরক্ষিত হয়েছে",
        text: "আপনার ব্যক্তিগত রক্তদানের তথ্য সফলভাবে হালনাগাদ করা হয়েছে।",
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "সংরক্ষণ ব্যর্থ হয়েছে",
        text:
          err.response?.data?.message || "রক্তদানের তথ্য সংরক্ষণ করা যায়নি।",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const totalDonations = profile?.donationCount ?? 0;
  const unlistedDonations = Math.max(
    0,
    totalDonations - donationHistory.length,
  );

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewDonationPhotoFile(file);
    setNewDonationPhotoPreview(URL.createObjectURL(file));
  };

  const clearSelectedPhoto = () => {
    setNewDonationPhotoFile(null);
    if (newDonationPhotoPreview) {
      URL.revokeObjectURL(newDonationPhotoPreview);
    }
    setNewDonationPhotoPreview("");
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const handleLogNewDonation = async () => {
    if (!user?.email || !newDonationDate) return;

    setSavingDonation(true);
    try {
      let photoUrl;
      if (newDonationPhotoFile) {
        setUploadingPhoto(true);
        photoUrl = await uploadToImgBB(newDonationPhotoFile);
        setUploadingPhoto(false);
      }

      const isNew = donationEntryMode === "new";
      const parsedSerial = Number(newDonationSerial);

      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          newDonation: {
            serialNumber:
              Number.isFinite(parsedSerial) && parsedSerial > 0
                ? parsedSerial
                : undefined,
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
      Swal.fire({
        icon: "success",
        title: isNew
          ? "রক্তদানের তথ্য যুক্ত হয়েছে!"
          : "পূর্ববর্তী তারিখ যুক্ত হয়েছে!",
        text: isNew
          ? "রক্তদানের জন্য ধন্যবাদ। ৪ মাস পর পুনরায় উপযুক্ত হলে আপনাকে ইমেইলে মনে করিয়ে দেওয়া হবে।"
          : "আপনার পূর্ববর্তী রক্তদানের তারিখ তালিকায় সংরক্ষণ করা হয়েছে।",
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "তথ্য যুক্ত করা যায়নি",
        text: err.response?.data?.message || "অনুগ্রহ করে আবার চেষ্টা করুন।",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setUploadingPhoto(false);
      setSavingDonation(false);
    }
  };

  const handleRemoveHistoryItem = async (indexToRemove) => {
    if (!user?.email) return;
    const nextHistory = donationHistory.filter(
      (_, idx) => idx !== indexToRemove,
    );

    setSavingDonation(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          donationHistory: nextHistory,
        },
      );
      await refetch();
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "তথ্য মুছে ফেলা যায়নি",
        text: err.response?.data?.message || "অনুগ্রহ করে আবার চেষ্টা করুন।",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-2xl space-y-4">
        <div className="h-20 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-4">
      {/* Dedicated Profile Form View */}
      {activeTab === "profile" && (
        <>
          {/* Compact Status Strip */}
          <div
            className={`flex items-center gap-3 rounded-2xl border px-4 py-3 ${statusInfo.classes}`}
          >
            <StatusIcon className="h-4 w-4 shrink-0" />
            <p className="text-xs leading-snug">
              <span className="font-bold">{statusInfo.label}:</span>{" "}
              <span className="opacity-90">{statusInfo.desc}</span>
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-8"
          >
            <div className="border-b border-slate-200/60 pb-4 dark:border-slate-800/60">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                Basic Information
              </h2>
              <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Account Email:{" "}
                <span className="font-semibold">{user?.email}</span>
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="profile-phone"
                name="phone"
                type="tel"
                label="Phone Number"
                value={formData.phone}
                onChange={handleChange}
                placeholder="017XXXXXXXX"
                icon={Phone}
                required
              />
              <InputField
                id="profile-name"
                name="displayName"
                label="Full Name"
                value={formData.displayName}
                onChange={handleChange}
                placeholder="Your full name"
                icon={User}
                required
              />
            </div>

            {lookupStatus === "checking" && (
              <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
                <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
                <span>
                  Checking existing Blood Bank records for this number...
                </span>
              </div>
            )}

            {lookupStatus === "found" && (
              <div className="flex items-center gap-2 rounded-xl border border-emerald-500/25 bg-emerald-50/70 px-3.5 py-2.5 text-xs font-medium text-emerald-800 dark:border-emerald-500/20 dark:bg-emerald-950/40 dark:text-emerald-300">
                <span>
                  Matched an existing Blood Bank record for this number — your
                  details were auto-filled. Please review before submitting.
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <SelectField
                id="profile-blood-group"
                name="bloodGroup"
                label="Blood Group"
                value={formData.bloodGroup}
                onChange={handleChange}
                options={BLOOD_GROUP_OPTIONS}
                placeholder="Select Blood Group"
                icon={Droplet}
                required
              />
              <InputField
                id="profile-ssc-batch"
                name="sscBatch"
                label="SSC Batch"
                value={formData.sscBatch}
                onChange={handleChange}
                placeholder="e.g. 2019"
                icon={GraduationCap}
              />
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <InputField
                id="profile-present-address"
                name="presentAddress"
                label="Present Address"
                value={formData.presentAddress}
                onChange={handleChange}
                placeholder="e.g. Dhaka / Rowmari"
                icon={MapPin}
                required
              />
              <InputField
                id="profile-permanent-address"
                name="permanentAddress"
                label="Permanent Address"
                value={formData.permanentAddress}
                onChange={handleChange}
                placeholder="e.g. Rowmari, Kurigram"
                icon={Home}
              />
            </div>

            <label
              htmlFor="profile-show-blood-bank"
              className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3.5 transition-colors hover:border-emerald-500/40 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <input
                id="profile-show-blood-bank"
                name="showInBloodBank"
                type="checkbox"
                checked={Boolean(formData.showInBloodBank)}
                onChange={handleChange}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
              <div className="text-xs">
                <p className="font-semibold text-slate-900 dark:text-white">
                  Show my info in the public Blood Bank
                </p>
                <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                  When approved by an admin, your name, blood group, phone
                  number, SSC batch, and addresses will be visible on the public
                  Blood Bank page.
                </p>
              </div>
            </label>

            <div className="flex justify-end border-t border-slate-200/60 pt-4 dark:border-slate-800/60">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                <span>
                  {saving ? "Submitting..." : "Save & Request Approval"}
                </span>
              </button>
            </div>
          </form>
        </>
      )}

      {/* Private Blood Donation Tracker (Optional) */}
      {activeTab === "donation" && (
        <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/60 pb-4 dark:border-slate-800/60">
            <div>
              <div className="flex items-center gap-2">
                <HeartHandshake className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  আমার রক্তদান ট্র্যাকার
                </h2>
              </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-300">
              <Lock className="h-3 w-3" />
              শুধুমাত্র আপনার জন্য
            </span>
          </div>

          {/* Top Info Cards (Flex / Grid) */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {/* Total Donations */}
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/25 bg-emerald-50/60 p-4 dark:border-emerald-500/20 dark:bg-emerald-950/25">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <Droplet className="h-5 w-5" />
              </div>
              <div>
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  মোট রক্তদান
                </p>
                <p className="text-xl font-black text-slate-900 dark:text-white">
                  {profile?.donationCount ?? 0}{" "}
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                    বার
                  </span>
                </p>
              </div>
            </div>

            {/* Last Donation Date */}
            <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
                <Calendar className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  সর্বশেষ রক্তদান
                </p>
                <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                  {eligibility ? eligibility.lastDateLabel : "তথ্য নেই"}
                </p>
              </div>
            </div>

            {/* 4-Month Eligibility Status */}
            <div
              className={`flex flex-col justify-center rounded-2xl border p-4 ${
                !eligibility
                  ? "border-slate-200/80 bg-slate-50/70 dark:border-slate-800 dark:bg-slate-800/40"
                  : eligibility.isEligible
                    ? "border-emerald-500/25 bg-emerald-50/70 dark:border-emerald-500/20 dark:bg-emerald-950/30"
                    : "border-amber-500/25 bg-amber-50/70 dark:border-amber-500/20 dark:bg-amber-950/30"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  রক্তদানের উপযুক্ততা
                </p>
                {eligibility && (
                  <span
                    className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                      eligibility.isEligible
                        ? "text-emerald-700 dark:text-emerald-300"
                        : "text-amber-700 dark:text-amber-300"
                    }`}
                  >
                    {eligibility.isEligible ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        উপযুক্ত
                      </>
                    ) : (
                      <>
                        <Clock className="h-3.5 w-3.5" />
                        {eligibility.daysRemaining} দিন বাকি
                      </>
                    )}
                  </span>
                )}
              </div>
              <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
                {!eligibility
                  ? "তারিখ দেওয়া হয়নি"
                  : eligibility.isEligible
                    ? "এখন রক্তদান করতে পারবেন"
                    : eligibility.eligibleDateLabel}
              </p>
              {eligibility && (
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200/80 dark:bg-slate-700">
                  <div
                    className={`h-full rounded-full transition-all ${
                      eligibility.isEligible ? "bg-emerald-500" : "bg-amber-500"
                    }`}
                    style={{ width: `${eligibility.progressPercent}%` }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* Quick Log New Donation / Backfill Past Date (with Serial) */}
          <div className="space-y-3 rounded-2xl border border-emerald-500/20 bg-emerald-50/40 p-4 dark:border-emerald-500/15 dark:bg-emerald-950/15">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                রক্তদানের তথ্য যুক্ত করুন
              </p>
              <div className="inline-flex rounded-xl border border-slate-200 bg-white p-0.5 text-[11px] dark:border-slate-700 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setDonationEntryMode("new")}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                    donationEntryMode === "new"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  নতুন রক্তদান (+১)
                </button>
                <button
                  type="button"
                  onClick={() => setDonationEntryMode("backfill")}
                  className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                    donationEntryMode === "backfill"
                      ? "bg-emerald-600 text-white"
                      : "text-slate-600 hover:text-slate-900 dark:text-slate-300"
                  }`}
                >
                  আগের তারিখ যোগ
                </button>
              </div>
            </div>

            {donationEntryMode === "backfill" && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                মোট সংখ্যা না বাড়িয়ে আপনার পূর্ববর্তী রক্তদানের সিরিয়াল ও
                তারিখ সংরক্ষণ করুন।
              </p>
            )}

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
              <div className="sm:col-span-3">
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  সিরিয়ালঃ
                </label>
                <input
                  type="number"
                  min="1"
                  value={newDonationSerial}
                  onChange={(e) => setNewDonationSerial(e.target.value)}
                  placeholder={
                    donationEntryMode === "new"
                      ? `যেমন: ${totalDonations + 1}`
                      : "যেমন: 10"
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-4">
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  তারিখঃ
                </label>
                <input
                  type="date"
                  value={newDonationDate}
                  max={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setNewDonationDate(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <div className="sm:col-span-5">
                <label className="mb-1 block text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  নোটঃ (ঐচ্ছিক)
                </label>
                <input
                  type="text"
                  value={newDonationNote}
                  onChange={(e) => setNewDonationNote(e.target.value)}
                  placeholder="যেমন: হাসপাতাল / শহর"
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>
            </div>

            {/* Optional Photo Upload & Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <div className="flex flex-wrap items-center gap-2.5">
                <input
                  ref={photoInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelect}
                  className="hidden"
                />
                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  ছবিঃ
                </span>
                <button
                  type="button"
                  onClick={() => photoInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-emerald-500/40 bg-white px-3 py-1.5 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 dark:bg-slate-900 dark:text-emerald-300 dark:hover:bg-emerald-950/30"
                >
                  <ImagePlus className="h-3.5 w-3.5" />
                  <span>
                    {newDonationPhotoFile
                      ? "ছবি পরিবর্তন করুন"
                      : "ছবি যুক্ত করুন (ঐচ্ছিক)"}
                  </span>
                </button>

                {newDonationPhotoPreview && (
                  <div className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2 py-1 text-[11px] dark:border-slate-700 dark:bg-slate-900">
                    <img
                      src={newDonationPhotoPreview}
                      alt="Preview"
                      className="h-6 w-6 rounded object-cover"
                    />
                    <span className="max-w-[120px] truncate text-slate-600 dark:text-slate-300">
                      {newDonationPhotoFile?.name}
                    </span>
                    <button
                      type="button"
                      onClick={clearSelectedPhoto}
                      className="rounded p-0.5 text-slate-400 hover:text-rose-500"
                      title="ছবি সরান"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={savingDonation || !newDonationDate}
                onClick={handleLogNewDonation}
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
              >
                {uploadingPhoto ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>
                  {uploadingPhoto
                    ? "ছবি আপলোড হচ্ছে..."
                    : donationEntryMode === "new"
                      ? "রক্তদান যুক্ত করুন"
                      : "তারিখ সংরক্ষণ করুন"}
                </span>
              </button>
            </div>
          </div>

          {/* Previous Donations Flex Box (Shown after entry form with serial numbers) */}
          <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                পূর্ববর্তী রক্তদানের তালিকা{" "}
                {donationHistory.length > 0 && (
                  <span className="ml-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                    {donationHistory.length}
                  </span>
                )}
              </p>
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                {totalDonations > donationHistory.length
                  ? `মোট ${totalDonations} বারের মধ্যে ${donationHistory.length}টির তারিখ সংরক্ষিত`
                  : "পরবর্তী নির্দিষ্ট তারিখ বাধ্যতামূলক নয়"}
              </span>
            </div>

            {donationHistory.length > 0 || unlistedDonations > 0 ? (
              <div className="flex flex-wrap gap-2">
                {donationHistory.map((item, idx) => {
                  const milestoneNum =
                    typeof item.serialNumber === "number" &&
                    item.serialNumber > 0
                      ? item.serialNumber
                      : Math.max(1, totalDonations - idx);
                  return (
                    <div
                      key={`${item.date}-${milestoneNum}-${idx}`}
                      className="group inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs shadow-sm transition-colors hover:border-emerald-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-emerald-500/40"
                    >
                      <span className="rounded-md bg-emerald-500/10 px-1.5 py-0.5 text-[10px] font-bold text-emerald-700 dark:text-emerald-300">
                        সিরিয়াল #{milestoneNum}
                      </span>
                      {item.photoUrl ? (
                        <button
                          type="button"
                          onClick={() =>
                            Swal.fire({
                              imageUrl: item.photoUrl,
                              imageAlt: "রক্তদানের ছবি",
                              title: `সিরিয়াল #${milestoneNum} • ${new Date(
                                item.date,
                              ).toLocaleDateString("bn-BD", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}`,
                              text: item.note || "",
                              confirmButtonColor: "#059669",
                              confirmButtonText: "বন্ধ করুন",
                            })
                          }
                          title="ছবি দেখুন"
                          className="shrink-0 overflow-hidden rounded-lg ring-1 ring-emerald-500/30"
                        >
                          <img
                            src={item.photoUrl}
                            alt="Donation"
                            className="h-6 w-6 object-cover"
                          />
                        </button>
                      ) : (
                        <Calendar className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                      )}
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="font-semibold text-slate-800 dark:text-slate-100">
                          {new Date(item.date).toLocaleDateString("bn-BD", {
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </span>
                        {item.note && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[11px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                            {item.note}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveHistoryItem(idx)}
                        title="তালিকা থেকে সরান"
                        className="ml-0.5 rounded-md p-0.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  );
                })}

                {unlistedDonations > 0 && (
                  <div className="inline-flex items-center gap-1.5 rounded-xl border border-dashed border-slate-300 bg-slate-100/70 px-3 py-2 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-300">
                    <span className="font-bold text-slate-700 dark:text-slate-200">
                      #1 – #{unlistedDonations}:
                    </span>
                    <span>পূর্ববর্তী রক্তদান (তারিখবিহীন)</span>
                  </div>
                )}
              </div>
            ) : (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                এখনো কোনো পূর্ববর্তী রক্তদানের তারিখ যুক্ত করা হয়নি। উপরের
                ফর্ম থেকে সিরিয়াল ও তারিখ যুক্ত করুন।
              </p>
            )}
          </div>

          {/* Collapsible Manual Count / Last Date / Email Opt-in */}
          <div className="border-t border-slate-200/60 pt-4 dark:border-slate-800/60">
            <button
              type="button"
              onClick={() => setShowTrackerSettings((prev) => !prev)}
              className="flex w-full items-center justify-between rounded-2xl border border-slate-200/80 bg-slate-50/70 px-4 py-3 text-left text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <span className="inline-flex items-center gap-2">
                <SlidersHorizontal className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>মোট সংখ্যা ও রিমাইন্ডার সেটিংস পরিবর্তন করুন</span>
              </span>
              <ChevronDown
                className={`h-4 w-4 text-slate-400 transition-transform duration-200 ${
                  showTrackerSettings ? "rotate-180" : ""
                }`}
              />
            </button>

            {showTrackerSettings && (
              <form
                onSubmit={handleSaveDonationTracker}
                className="mt-3 space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/40 p-4 dark:border-slate-800 dark:bg-slate-800/20"
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="donation-count"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      মোট কতবার রক্তদান করেছেন
                    </label>
                    <input
                      id="donation-count"
                      type="number"
                      min="0"
                      value={donationForm.donationCount}
                      onChange={(e) =>
                        setDonationForm((prev) => ({
                          ...prev,
                          donationCount: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-slate-200 bg-background px-3.5 py-2.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="last-donation-date"
                      className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
                    >
                      সর্বশেষ রক্তদানের তারিখ
                    </label>
                    <div className="relative">
                      <Calendar className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                      <input
                        id="last-donation-date"
                        type="date"
                        max={new Date().toISOString().split("T")[0]}
                        value={donationForm.lastDonationDate}
                        onChange={(e) =>
                          setDonationForm((prev) => ({
                            ...prev,
                            lastDonationDate: e.target.value,
                          }))
                        }
                        className="w-full rounded-xl border border-slate-200 bg-background py-2.5 pl-9 pr-3.5 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
                      />
                    </div>
                  </div>
                </div>

                <label
                  htmlFor="donation-reminder-opt-in"
                  className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-700 dark:text-slate-300"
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
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>
                    সর্বশেষ রক্তদানের ৪ মাস পর পুনরায় উপযুক্ত হলে আমাকে ইমেইলে
                    রিমাইন্ডার পাঠান
                  </span>
                </label>

                <div className="flex justify-end">
                  <button
                    type="submit"
                    disabled={savingDonation}
                    className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>
                      {savingDonation ? "সংরক্ষণ হচ্ছে..." : "সংরক্ষণ করুন"}
                    </span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProfilePage;
