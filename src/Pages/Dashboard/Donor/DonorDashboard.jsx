import { useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { HeartHandshake, UserCheck, ArrowRight } from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import { API_ENDPOINTS } from "../../../config/api";
import ProfilePage from "../Profile/ProfilePage";

const DonorDashboard = () => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();
  const [avatarError, setAvatarError] = useState(false);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["myProfile", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}`,
      );
      return res?.data?.data || null;
    },
  });

  const displayName =
    profile?.displayName ||
    profile?.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    "Member";
  const initial = displayName.charAt(0).toUpperCase();

  const profileFields = [
    profile?.displayName || profile?.name,
    profile?.phone || user?.phoneNumber,
    profile?.bloodGroup,
    profile?.sscBatch,
    profile?.presentAddress,
    profile?.permanentAddress,
  ];
  const completedCount = profileFields.filter(
    (v) => String(v || "").trim().length > 0,
  ).length;
  const completePercent = Math.round(
    (completedCount / profileFields.length) * 100,
  );
  const isProfileComplete = completePercent === 100;
  const isReady = isProfileComplete || profile?.profileStatus === "approved";

  if (!isLoading && isReady) {
    return <ProfilePage defaultTab="donation" />;
  }

  return (
    <div className="mx-auto max-w-4xl space-y-4 py-2 sm:space-y-6 sm:py-4">
      {/* Compact Top-Left Profile Info Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-card px-4 py-3.5 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl sm:px-6 sm:py-4">
        <div className="flex min-w-0 items-center gap-3">
          {user?.photoURL && !avatarError ? (
            <img
              src={user.photoURL}
              alt={displayName}
              onError={() => setAvatarError(true)}
              referrerPolicy="no-referrer"
              className="h-11 w-11 shrink-0 rounded-full object-cover ring-2 ring-emerald-500/25"
            />
          ) : (
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-sm font-bold text-white ring-2 ring-emerald-500/25">
              {initial}
            </div>
          )}

          <div className="min-w-0">
            <h1 className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
              {displayName}
            </h1>
            {user?.email && (
              <p className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                {user.email}
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/dashboard/profile"
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white no-underline shadow-sm transition-colors hover:bg-emerald-700"
          >
            <UserCheck className="h-3.5 w-3.5" />
            <span>{isReady ? "আমার প্রোফাইল" : "প্রোফাইল সম্পূর্ণ করুন"}</span>
          </Link>
          <Link
            to="/dashboard/bg-tracker"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <HeartHandshake className="h-3.5 w-3.5 text-rose-500" />
            <span>রক্তদান ট্র্যাকার</span>
          </Link>
        </div>
      </div>

      {/* Auto-Active Profile Completion Card */}
      <div className="rounded-3xl border border-slate-200/80 bg-card p-5 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-8">
        {isLoading ? (
          <div className="h-20 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        ) : (
          <>
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                  আপনার ডোনার প্রোফাইল সম্পূর্ণ করুন ({completePercent}%)
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  সব তথ্য পূরণ করে ১০০% সম্পূর্ণ করলে স্বয়ংক্রিয়ভাবে রক্তদান ট্র্যাকার চালু হয়ে যাবে।
                </p>
              </div>
              <Link
                to="/dashboard/profile"
                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2.5 text-xs font-semibold text-white no-underline shadow-sm transition-colors hover:bg-emerald-700"
              >
                <span>প্রোফাইলে যান</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>

            <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  completePercent === 100 ? "bg-emerald-500" : "bg-rose-500"
                }`}
                style={{ width: `${completePercent}%` }}
              />
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DonorDashboard;
