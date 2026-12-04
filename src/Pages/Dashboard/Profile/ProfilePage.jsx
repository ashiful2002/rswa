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
  Briefcase,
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
} from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import { API_ENDPOINTS } from "../../../config/api";
import { InputField, SelectField } from "../../../Components/shared/FormFields";
import TabFilter from "../../../Components/shared/TabFilter";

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
    eligibleDateLabel: eligibleDate.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }),
    lastDateLabel: lastDate.toLocaleDateString("en-US", {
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

const ProfilePage = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const [formData, setFormData] = useState({
    displayName: "",
    phone: "",
    bloodGroup: "",
    sscBatch: "",
    presentAddress: "",
    permanentAddress: "",
    occupation: "",
    showInBloodBank: true,
  });
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState("profile");
  const [avatarError, setAvatarError] = useState(false);
  const [savingDonation, setSavingDonation] = useState(false);
  const [donationForm, setDonationForm] = useState({
    donationCount: 0,
    lastDonationDate: "",
    donationReminderOptIn: true,
  });
  const [newDonationDate, setNewDonationDate] = useState(
    () => new Date().toISOString().split("T")[0],
  );
  const [newDonationNote, setNewDonationNote] = useState("");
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
      setFormData({
        displayName:
          profile?.displayName ||
          profile?.name ||
          user?.displayName ||
          user?.email?.split("@")[0] ||
          "",
        phone: profile?.phone || "",
        bloodGroup: normalizeBloodGroup(profile?.bloodGroup) || "",
        sscBatch: profile?.sscBatch || "",
        presentAddress: profile?.presentAddress || "",
        permanentAddress: profile?.permanentAddress || "",
        occupation: profile?.occupation || "",
        showInBloodBank: profile?.showInBloodBank ?? true,
      });
      lastCheckedPhoneRef.current = profile?.phone || "";
      phoneEditedRef.current = false;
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
          occupation: formData.occupation.trim(),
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
  const avatarUrl = !avatarError ? user?.photoURL || profile?.photoURL : null;
  const displayTitle =
    formData.displayName ||
    profile?.displayName ||
    profile?.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Member";
  const initials = displayTitle
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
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
        title: "Donation Tracker Updated",
        text: "Your private blood donation record has been saved.",
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Update Failed",
        text:
          err.response?.data?.message || "Could not update donation record.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const handleLogNewDonation = async () => {
    if (!user?.email || !newDonationDate) return;

    setSavingDonation(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          newDonation: {
            date: newDonationDate,
            note: newDonationNote.trim() || undefined,
          },
          donationReminderOptIn: Boolean(donationForm.donationReminderOptIn),
        },
      );
      setNewDonationNote("");
      await refetch();
      Swal.fire({
        icon: "success",
        title: "Donation Logged!",
        text: "Thank you for donating blood. We'll remind you by email after 4 months.",
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: "Could Not Log Donation",
        text: err.response?.data?.message || "Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const handleRemoveHistoryItem = async (indexToRemove) => {
    if (!user?.email) return;
    const nextHistory = donationHistory.filter((_, idx) => idx !== indexToRemove);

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
        title: "Could Not Remove Entry",
        text: err.response?.data?.message || "Please try again.",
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
    <div className="mx-auto max-w-2xl space-y-5">
      {/* User Profile Header Card */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200/80 bg-card p-5 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={displayTitle}
              onError={() => setAvatarError(true)}
              referrerPolicy="no-referrer"
              className="h-16 w-16 shrink-0 rounded-full object-cover ring-2 ring-emerald-500/30"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-emerald-500/10 text-lg font-bold text-emerald-700 ring-2 ring-emerald-500/20 dark:text-emerald-300">
              {initials || <User className="h-7 w-7" />}
            </div>
          )}
          <div className="min-w-0">
            <h1 className="truncate text-lg font-bold text-slate-900 dark:text-white">
              {displayTitle}
            </h1>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">
              {user?.email}
            </p>
            {(formData.bloodGroup || profile?.bloodGroup) && (
              <span className="mt-1.5 inline-flex items-center gap-1 rounded-full bg-rose-500/10 px-2.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-400">
                <Droplet className="h-3 w-3" />
                {formData.bloodGroup || profile?.bloodGroup}
              </span>
            )}
          </div>
        </div>

        <div
          className={`flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 sm:max-w-xs ${statusInfo.classes}`}
        >
          <StatusIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="text-xs font-bold leading-tight">
              {statusInfo.label}
            </p>
            <p className="mt-0.5 text-[11px] leading-snug opacity-90">
              {statusInfo.desc}
            </p>
          </div>
        </div>
      </div>

      {/* Section Tabs */}
      <TabFilter
        categories={[
          { value: "profile", label: "Basic Information" },
          { value: "donation", label: "Blood Donation Tracker" },
        ]}
        selectedCategory={activeTab}
        setSelectedCategory={setActiveTab}
        activeColor={activeTab === "donation" ? "rose" : "emerald"}
        className="!mb-0"
      />

      {/* Profile Form Card */}
      {activeTab === "profile" && (
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-8"
      >
        <div className="border-b border-slate-200/60 pb-4 dark:border-slate-800/60">
          <h2 className="text-lg font-bold text-slate-900 dark:text-white">
            Basic Information
          </h2>
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            Account Email: <span className="font-semibold">{user?.email}</span>
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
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
        </div>

        {lookupStatus === "checking" && (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200/80 bg-slate-50/80 px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300">
            <Loader2 className="h-3.5 w-3.5 animate-spin text-emerald-600" />
            <span>Checking existing Blood Bank records for this number...</span>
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

        <InputField
          id="profile-occupation"
          name="occupation"
          label="Occupation / Institution"
          value={formData.occupation}
          onChange={handleChange}
          placeholder="e.g. Student / Teacher / Engineer"
          icon={Briefcase}
        />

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
              When approved by an admin, your name, blood group, phone number,
              SSC batch, and addresses will be visible on the public Blood Bank
              page.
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
            <span>{saving ? "Submitting..." : "Save & Request Approval"}</span>
          </button>
        </div>
      </form>
      )}

      {/* Private Blood Donation Tracker (Optional) */}
      {activeTab === "donation" && (
      <div className="space-y-5 rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-slate-200/60 pb-4 dark:border-slate-800/60">
          <div>
            <div className="flex items-center gap-2">
              <HeartHandshake className="h-5 w-5 text-rose-500" />
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                My Blood Donation Tracker
              </h2>
            </div>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              Optional — track your donations and get a 4-month email reminder
              when you&apos;re eligible again.
            </p>
          </div>
          <span className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-slate-100 px-2.5 py-1 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <Lock className="h-3 w-3" />
            Private to you
          </span>
        </div>

        {/* Top Info Cards (Flex / Grid) */}
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {/* Total Donations */}
          <div className="flex items-center gap-3 rounded-2xl border border-rose-500/20 bg-rose-50/50 p-4 dark:border-rose-500/20 dark:bg-rose-950/20">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-600 dark:text-rose-400">
              <Droplet className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Total Donated
              </p>
              <p className="text-xl font-black text-slate-900 dark:text-white">
                {profile?.donationCount ?? 0}{" "}
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  {(profile?.donationCount ?? 0) === 1 ? "time" : "times"}
                </span>
              </p>
            </div>
          </div>

          {/* Last Donation Date */}
          <div className="flex items-center gap-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-200/70 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
              <Calendar className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Last Donation
              </p>
              <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                {eligibility ? eligibility.lastDateLabel : "Not recorded"}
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
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Eligibility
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
                      Ready
                    </>
                  ) : (
                    <>
                      <Clock className="h-3.5 w-3.5" />
                      {eligibility.daysRemaining}d left
                    </>
                  )}
                </span>
              )}
            </div>
            <p className="mt-0.5 text-sm font-bold text-slate-900 dark:text-white">
              {!eligibility
                ? "No date set"
                : eligibility.isEligible
                  ? "Eligible Now"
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

        {/* Previous Donations Flex Box (Top Section) */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/50 p-4 dark:border-slate-800 dark:bg-slate-800/30">
          <div className="mb-2.5 flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Previous Donations{" "}
              {donationHistory.length > 0 && (
                <span className="ml-1 rounded-full bg-rose-500/10 px-2 py-0.5 text-[11px] font-bold text-rose-600 dark:text-rose-400">
                  {donationHistory.length}
                </span>
              )}
            </p>
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              No fixed next date
            </span>
          </div>

          {donationHistory.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {donationHistory.map((item, idx) => (
                <div
                  key={`${item.date}-${idx}`}
                  className="group inline-flex items-center gap-2 rounded-xl border border-slate-200/90 bg-white px-3 py-2 text-xs shadow-sm transition-colors hover:border-rose-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-rose-500/40"
                >
                  <Calendar className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {new Date(item.date).toLocaleDateString("en-US", {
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
                    title="Remove entry"
                    className="ml-0.5 rounded-md p-0.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No past donation dates logged yet. Use the form below whenever you
              donate blood.
            </p>
          )}
        </div>

        {/* Quick Log New Donation */}
        <div className="rounded-2xl border border-slate-200/80 bg-slate-50/60 p-4 dark:border-slate-800 dark:bg-slate-800/30">
          <p className="mb-2.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
            Log a New Donation
          </p>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1.3fr_auto]">
            <input
              type="date"
              value={newDonationDate}
              max={new Date().toISOString().split("T")[0]}
              onChange={(e) => setNewDonationDate(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <input
              type="text"
              value={newDonationNote}
              onChange={(e) => setNewDonationNote(e.target.value)}
              placeholder="Optional note (e.g. Hospital / City)"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
            <button
              type="button"
              disabled={savingDonation || !newDonationDate}
              onClick={handleLogNewDonation}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:opacity-60"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Log Donation</span>
            </button>
          </div>
        </div>

        {/* Manual Count / Last Date / Email Opt-in */}
        <form
          onSubmit={handleSaveDonationTracker}
          className="space-y-3 border-t border-slate-200/60 pt-4 dark:border-slate-800/60"
        >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="donation-count"
                className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300"
              >
                Total Times Donated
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
                Last Donation Date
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
              Send me an email reminder 4 months after my last donation when
              I&apos;m eligible again
            </span>
          </label>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={savingDonation}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-200 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{savingDonation ? "Saving..." : "Save Tracker"}</span>
            </button>
          </div>
        </form>
      </div>
      )}
    </div>
  );
};

export default ProfilePage;
