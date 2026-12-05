import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  User,
  Mail,
  Phone,
  Droplet,
  GraduationCap,
  Briefcase,
  MapPin,
  Home,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Shield,
  HeartHandshake,
  Eye,
  EyeOff,
} from "lucide-react";
import useAxiosSecure from "../../hooks/useAxiosSecure/useAxiosSecure";
import { API_ENDPOINTS } from "../../config/api";

const STATUS_BADGE = {
  approved: {
    label: "Approved",
    icon: CheckCircle2,
    classes:
      "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  },
  pending: {
    label: "Pending Approval",
    icon: Clock,
    classes:
      "bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  },
  rejected: {
    label: "Rejected",
    icon: XCircle,
    classes: "bg-rose-100 text-rose-800 dark:bg-rose-950/60 dark:text-rose-300",
  },
  incomplete: {
    label: "Incomplete",
    icon: AlertCircle,
    classes:
      "bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300",
  },
};

const formatDateTime = (value) => {
  if (!value) return "N/A";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatDateOnly = (value) => {
  if (!value) return "N/A";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 rounded-2xl border border-slate-200/70 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-800/40">
    <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
      <Icon className="h-4 w-4" />
    </div>
    <div className="min-w-0 flex-1">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
        {label}
      </p>
      <p className="mt-0.5 break-words text-sm font-semibold text-slate-900 dark:text-white">
        {value || "Not provided"}
      </p>
    </div>
  </div>
);

const AdminUserProfileView = () => {
  const { email } = useParams();
  const decodedEmail = decodeURIComponent(email || "");
  const axiosSecure = useAxiosSecure();
  const [avatarError, setAvatarError] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  const {
    data: userData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["adminUserProfileView", decodedEmail],
    enabled: Boolean(decodedEmail),
    queryFn: async () => {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.USERS}/${encodeURIComponent(decodedEmail)}`,
      );
      return res?.data?.data || null;
    },
  });

  const handleProfileStatusChange = async (newStatus) => {
    if (!userData?.email) return;
    const isApprove = newStatus === "approved";

    const confirm = await Swal.fire({
      title: isApprove ? "Approve User Profile?" : "Reject User Profile?",
      text: `${userData.displayName || userData.name || userData.email} (${userData.email})`,
      icon: isApprove ? "question" : "warning",
      showCancelButton: true,
      confirmButtonColor: isApprove ? "#059669" : "#d97706",
      confirmButtonText: isApprove ? "Yes, Approve" : "Yes, Reject",
    });

    if (!confirm.isConfirmed) return;

    setUpdatingStatus(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${encodeURIComponent(userData.email)}/profile-status`,
        { profileStatus: newStatus },
      );
      await refetch();
      Swal.fire({
        icon: "success",
        title: isApprove ? "Profile Approved" : "Profile Rejected",
        timer: 1400,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update profile status.",
        "error",
      );
    } finally {
      setUpdatingStatus(false);
    }
  };

  if (isLoading) {
    return (
      <div className="mx-auto max-w-4xl space-y-4">
        <div className="h-8 w-44 animate-pulse rounded-xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-32 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-72 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="mx-auto max-w-2xl rounded-3xl border border-slate-200 bg-card p-8 text-center dark:border-slate-800 dark:!bg-slate-900">
        <User className="mx-auto mb-3 h-12 w-12 text-slate-400" />
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
          User Not Found
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Could not find an active user record for {decodedEmail}.
        </p>
        <Link
          to="/dashboard/users"
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white no-underline hover:bg-emerald-700"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to User Management
        </Link>
      </div>
    );
  }

  const displayName =
    userData.displayName ||
    userData.name ||
    userData.Name ||
    userData.email?.split("@")[0];
  const fullName =
    userData.name ||
    userData.displayName ||
    userData.Name ||
    userData.email?.split("@")[0];
  const presentAddress =
    userData.presentAddress ||
    userData.present_address ||
    userData.Present_Address;
  const permanentAddress =
    userData.permanentAddress ||
    userData.permanent_address ||
    userData.Permanent_Address;
  const phone = userData.phone || userData.Phone_Number || userData.mobileNumber;
  const bloodGroup = userData.bloodGroup || userData.Blood_Group;
  const sscBatch = userData.sscBatch || userData.SSC_Batch;
  const statusInfo =
    STATUS_BADGE[userData.profileStatus] || STATUS_BADGE.incomplete;
  const StatusIcon = statusInfo.icon;
  const donationHistory = Array.isArray(userData.donationHistory)
    ? userData.donationHistory
    : [];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      {/* Back Link */}
      <div className="flex items-center justify-between gap-3">
        <Link
          to="/dashboard/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 no-underline hover:underline dark:text-emerald-400"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>Back to User Management</span>
        </Link>
      </div>

      {/* Top User Header Card */}
      <div className="flex flex-col gap-5 rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {userData.photoURL && !avatarError ? (
            <img
              src={userData.photoURL}
              alt={displayName}
              onError={() => setAvatarError(true)}
              referrerPolicy="no-referrer"
              className="h-16 w-16 shrink-0 rounded-2xl object-cover ring-2 ring-emerald-500/30 sm:h-20 sm:w-20"
            />
          ) : (
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-emerald-500/10 text-xl font-bold text-emerald-700 ring-2 ring-emerald-500/20 dark:text-emerald-300 sm:h-20 sm:w-20">
              {displayName?.charAt(0)?.toUpperCase() || "U"}
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-xl font-bold text-slate-900 dark:text-white">
              {displayName}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 truncate text-xs text-slate-500 dark:text-slate-400">
              <Mail className="h-3.5 w-3.5 shrink-0" />
              {userData.email}
            </p>
            <div className="mt-2.5 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold capitalize text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                <Shield className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
                {(userData.role || "donor").replace("_", " ")}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold ${statusInfo.classes}`}
              >
                <StatusIcon className="h-3 w-3" />
                {statusInfo.label}
              </span>
            </div>
          </div>
        </div>

        {/* Quick Approval Controls */}
        <div className="flex flex-wrap items-center gap-2">
          {userData.profileStatus !== "approved" && (
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleProfileStatusChange("approved")}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>Approve Profile</span>
            </button>
          )}
          {userData.profileStatus !== "rejected" && (
            <button
              type="button"
              disabled={updatingStatus}
              onClick={() => handleProfileStatusChange("rejected")}
              className="inline-flex items-center gap-1.5 rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800 transition-colors hover:bg-amber-100 disabled:opacity-60 dark:bg-amber-950/40 dark:text-amber-300 dark:hover:bg-amber-950/70"
            >
              <XCircle className="h-4 w-4" />
              <span>Reject Profile</span>
            </button>
          )}
        </div>
      </div>

      {/* Personal & Profile Details */}
      <div className="rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          Profile &amp; Contact Information
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <InfoRow icon={User} label="Full Name" value={fullName} />
          <InfoRow icon={Phone} label="Phone Number" value={phone} />
          <InfoRow icon={Droplet} label="Blood Group" value={bloodGroup} />
          <InfoRow icon={GraduationCap} label="SSC Batch" value={sscBatch} />
          <InfoRow
            icon={Briefcase}
            label="Occupation / Institution"
            value={userData.occupation}
          />
          <InfoRow
            icon={userData.showInBloodBank === false ? EyeOff : Eye}
            label="Public Blood Bank Visibility"
            value={
              userData.showInBloodBank === false
                ? "Hidden (Opted out)"
                : "Visible when approved"
            }
          />
          <InfoRow
            icon={MapPin}
            label="Present Address"
            value={presentAddress}
          />
          <InfoRow
            icon={Home}
            label="Permanent Address"
            value={permanentAddress}
          />
        </div>
      </div>

      {/* Blood Donation Tracker Summary */}
      <div className="rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900">
        <div className="mb-4 flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-rose-500" />
          <h2 className="text-base font-bold text-slate-900 dark:text-white">
            Blood Donation Activity
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
          <InfoRow
            icon={Droplet}
            label="Total Donations"
            value={`${userData.donationCount ?? 0} times`}
          />
          <InfoRow
            icon={Calendar}
            label="Last Donation Date"
            value={
              userData.lastDonationDate
                ? formatDateOnly(userData.lastDonationDate)
                : "Not recorded"
            }
          />
          <InfoRow
            icon={Mail}
            label="4-Month Reminder"
            value={
              userData.donationReminderOptIn === false ? "Opted Out" : "Enabled"
            }
          />
        </div>

        {donationHistory.length > 0 && (
          <div className="mt-4 border-t border-slate-200/70 pt-4 dark:border-slate-800">
            <p className="mb-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              Donation History ({donationHistory.length})
            </p>
            <div className="flex flex-wrap gap-2">
              {donationHistory.map((item, idx) => (
                <div
                  key={`${item.date}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50 px-3 py-1.5 text-xs dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <Calendar className="h-3.5 w-3.5 text-rose-500" />
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {formatDateOnly(item.date)}
                  </span>
                  {item.note && (
                    <span className="text-slate-500 dark:text-slate-400">
                      — {item.note}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Account Timestamps */}
      <div className="rounded-3xl border border-slate-200/80 bg-card p-6 shadow-sm dark:border-slate-800 dark:!bg-slate-900">
        <h2 className="mb-4 text-base font-bold text-slate-900 dark:text-white">
          Account Metadata
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
          <InfoRow
            icon={Calendar}
            label="Registered At"
            value={formatDateTime(userData.created_at || userData.createdAt)}
          />
          <InfoRow
            icon={Clock}
            label="Last Login"
            value={formatDateTime(userData.last_log_in)}
          />
          <InfoRow
            icon={Clock}
            label="Profile Submitted At"
            value={formatDateTime(userData.profileSubmittedAt)}
          />
          <InfoRow
            icon={Clock}
            label="Last Updated"
            value={formatDateTime(userData.updated_at || userData.updatedAt)}
          />
        </div>
      </div>
    </div>
  );
};

export default AdminUserProfileView;
