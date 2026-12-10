import { Fragment, useState } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import {
  Check,
  CheckCircle2,
  HeartHandshake,
  UserCheck,
  ArrowRight,
} from "lucide-react";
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

  const hasBasicInfo = Boolean(
    (profile?.phone || user?.phoneNumber) &&
      profile?.bloodGroup &&
      profile?.presentAddress,
  );
  const isSubmitted =
    profile?.profileStatus === "pending" ||
    profile?.profileStatus === "approved";
  const isApproved = profile?.profileStatus === "approved";
  const isRejected = profile?.profileStatus === "rejected";

  if (!isLoading && isApproved) {
    return <ProfilePage defaultTab="donation" />;
  }

  const steps = [
    {
      id: 1,
      title: "Step 1",
      subtitle: "Signed in to RSWA",
      status: "completed",
    },
    {
      id: 2,
      title: "Step 2",
      subtitle: "Complete basic info",
      status: hasBasicInfo ? "completed" : "current",
    },
    {
      id: 3,
      title: "Step 3",
      subtitle: isRejected ? "Needs revision" : "Submit for approval",
      status: isSubmitted ? "completed" : hasBasicInfo ? "current" : "upcoming",
    },
    {
      id: 4,
      title: "Step 4",
      subtitle: "Admin approved",
      status: isApproved
        ? "completed"
        : profile?.profileStatus === "pending"
          ? "current"
          : "upcoming",
    },
  ];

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
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="truncate text-sm font-bold text-slate-900 dark:text-white sm:text-base">
                {displayName}
              </h1>
              {/* Verification badge disabled for now
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                {isApproved ? "Verified" : "Member"}
              </span>
              */}
            </div>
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
            <span>{isApproved ? "My Profile" : "Complete Profile"}</span>
          </Link>
          <Link
            to="/dashboard/bg-tracker"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-slate-50/70 px-3.5 py-2 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <HeartHandshake className="h-3.5 w-3.5 text-rose-500" />
            <span>BG Tracker</span>
          </Link>
        </div>
      </div>

      {/* Profile Completion / Verification Stepper disabled for now */}
      {false && (
      <div className="rounded-3xl border border-slate-200/80 bg-card p-5 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2 sm:mb-6">
          <div>
            <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              Profile Completion Progress
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {isApproved
                ? "All steps completed! Your profile is verified and active."
                : "Follow these steps to get your RSWA profile approved."}
            </p>
          </div>
          {!isApproved && (
            <Link
              to="/dashboard/profile"
              className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-600 no-underline hover:text-emerald-700 dark:text-emerald-400"
            >
              <span>Go to Profile</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>

        {isLoading ? (
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100 dark:bg-slate-800" />
        ) : (
          <>
            {/* Mobile Vertical Stepper (matches reference) */}
            <div className="flex flex-col sm:hidden">
              {steps.map((step, index) => {
                const isDone = step.status === "completed";
                const isCurrent = step.status === "current";
                const isLast = index === steps.length - 1;

                return (
                  <div key={step.id} className="flex items-stretch gap-3.5">
                    <div className="flex flex-col items-center">
                      {isDone ? (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500 text-white shadow-sm shadow-teal-500/25">
                          <Check className="h-4 w-4 stroke-[2.75]" />
                        </div>
                      ) : isCurrent ? (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-teal-500 shadow-sm shadow-teal-500/25 ring-4 ring-teal-500/15">
                          <span className="h-3.5 w-3.5 rounded-[4px]  " />
                        </div>
                      ) : (
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                          <span className="h-3 w-3 rounded-[4px] bg-slate-300 dark:bg-slate-600" />
                        </div>
                      )}

                      {!isLast && (
                        <div
                          className={`my-1.5 w-0.5 flex-1 min-h-[24px] rounded-full ${
                            isDone || isCurrent
                              ? "bg-teal-500"
                              : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        />
                      )}
                    </div>

                    <div className={isLast ? "pt-0.5" : "pb-5 pt-0.5"}>
                      <p
                        className={`text-sm font-bold leading-tight ${
                          isDone || isCurrent
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-1 text-xs leading-snug text-slate-500 dark:text-slate-400">
                        {step.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Horizontal Stepper */}
            <div className="hidden sm:flex sm:items-start sm:justify-between">
              {steps.map((step, index) => {
                const isDone = step.status === "completed";
                const isCurrent = step.status === "current";
                const nextIsReached =
                  index < steps.length - 1 &&
                  (steps[index + 1].status === "completed" ||
                    steps[index + 1].status === "current");

                return (
                  <Fragment key={step.id}>
                    <div className="flex w-36 flex-col items-center text-center">
                      {isDone ? (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 text-white shadow-sm shadow-teal-500/25">
                          <Check className="h-5 w-5 stroke-[2.75]" />
                        </div>
                      ) : isCurrent ? (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-500 shadow-sm shadow-teal-500/25 ring-4 ring-teal-500/15">
                          <span className="h-4 w-4 rounded-[5px]  " />
                        </div>
                      ) : (
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                          <span className="h-3.5 w-3.5 rounded-[4px] bg-slate-300 dark:bg-slate-600" />
                        </div>
                      )}

                      <p
                        className={`mt-3 text-sm font-bold ${
                          isDone || isCurrent
                            ? "text-slate-900 dark:text-white"
                            : "text-slate-500 dark:text-slate-400"
                        }`}
                      >
                        {step.title}
                      </p>
                      <p className="mt-0.5 text-[11px] leading-snug text-slate-500 dark:text-slate-400">
                        {step.subtitle}
                      </p>
                    </div>

                    {index < steps.length - 1 && (
                      <div className="mt-5 flex-1 px-2">
                        <div
                          className={`h-0.5 w-full rounded-full transition-colors ${
                            isDone && nextIsReached
                              ? "bg-teal-500"
                              : isDone
                                ? "bg-teal-500/60"
                                : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        />
                      </div>
                    )}
                  </Fragment>
                );
              })}
            </div>
          </>
        )}
      </div>
      )}
    </div>
  );
};

export default DonorDashboard;
