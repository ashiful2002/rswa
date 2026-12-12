import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useQuery } from "@tanstack/react-query";
import { Link, useNavigate } from "react-router-dom";
import {
  Calendar,
  MapPin,
  Clock,
  Trophy,
  Gift,
  Users,
  User,
  Phone,
  Mail,
  Building2,
  Briefcase,
  CreditCard,
  Copy,
  Check,
  CheckCircle2,
  ArrowLeft,
  Sparkles,
  Flag,
  Droplet,
  Loader2,
  Lock,
} from "lucide-react";
import SEO from "../../Components/shared/SEO";
import { API_ENDPOINTS } from "../../config/api";
import { InputField, SelectField } from "../../Components/shared/FormFields";
import marathonBanner from "../../assets/marathon-banner.jpg";
import marathonBg from "../../assets/marathon-bg.jpg";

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

const CATEGORIES = [
  {
    id: "Student",
    label: "Student",
    subtitle: "School, College & University students",
  },
  {
    id: "Advisor RSWA",
    label: "Advisor RSWA",
    subtitle: "RSWA Advisors & Alumni",
  },
  {
    id: "General People",
    label: "General People",
    subtitle: "Open community runners",
  },
];

const PAYMENT_METHODS = ["bKash", "Nagad"];
const T_SHIRT_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];

const MarathonForm = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    category: "Student",
    mobileNumber: "",
    name: "",
    bloodGroup: "",
    gender: "Male",
    tShirtSize: "",
    email: "",
    institutionOrOccupation: "",
    presentAddress: "",
    paymentMethod: "bKash",
    senderMobileNumber: "",
    transactionId: "",
  });

  const [loading, setLoading] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);
  const [copiedMethod, setCopiedMethod] = useState(null);
  const [lookupStatus, setLookupStatus] = useState("idle"); // "idle" | "checking" | "found" | "not_found"
  const lastCheckedPhoneRef = useRef("");

  // Live slot counts, limits & payment numbers from backend
  const { data: summary, refetch: refetchSummary } = useQuery({
    queryKey: ["marathonSummary"],
    queryFn: async () => {
      const res = await axios.get(`${API_ENDPOINTS.MARATHON}/summary`);
      return res?.data?.data || null;
    },
    staleTime: 30 * 1000,
  });

  const maleSlotLimit = summary?.maleSlotLimit ?? 55;
  const femaleSlotLimit = summary?.femaleSlotLimit ?? 16;
  const maleRegistered = summary?.maleRegistered ?? 0;
  const femaleRegistered = summary?.femaleRegistered ?? 0;
  const maleRemaining = Math.max(0, maleSlotLimit - maleRegistered);
  const femaleRemaining = Math.max(0, femaleSlotLimit - femaleRegistered);
  const baseFee = summary?.registrationFee ?? 55;
  const registrationFee =
    formData.category === "Advisor RSWA"
      ? 500
      : formData.category === "General People"
        ? 155
        : baseFee;

  useEffect(() => {
    const trimmedPhone = formData.mobileNumber.trim();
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
        const res = await axios.get(
          `${API_ENDPOINTS.BLOOD_GROUP}/public-lookup-phone`,
          { params: { phone: trimmedPhone } },
        );
        const matched = res?.data?.data;
        if (matched) {
          setFormData((prev) => ({
            ...prev,
            name: matched.Name?.trim() || prev.name,
            bloodGroup:
              normalizeBloodGroup(matched.Blood_Group) || prev.bloodGroup,
            email: matched.email?.trim() || prev.email,
            presentAddress:
              matched.Present_Address?.trim() || prev.presentAddress,
          }));
          setLookupStatus("found");
        } else {
          setLookupStatus("not_found");
        }
      } catch (err) {
        console.error("Marathon donor lookup error:", err);
        setLookupStatus("idle");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.mobileNumber]);
  const paymentNumbers = summary?.paymentNumbers || {};

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCopyNumber = (method, number) => {
    if (!number) return;
    navigator.clipboard.writeText(number).then(() => {
      setCopiedMethod(method);
      setTimeout(() => setCopiedMethod(null), 2000);
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (summary?.isOpen === false) {
      Swal.fire({
        icon: "warning",
        title: "Form Closed",
        text: "This form is closed and is not accepting any new registrations.",
        confirmButtonColor: "#dc2626",
      });
      return;
    }

    if (
      !formData.name.trim() ||
      !formData.mobileNumber.trim() ||
      !formData.tShirtSize ||
      !formData.email.trim() ||
      !formData.institutionOrOccupation.trim() ||
      !formData.presentAddress.trim() ||
      !formData.senderMobileNumber.trim() ||
      !formData.transactionId.trim()
    ) {
      Swal.fire({
        icon: "warning",
        title: "All Required Fields Must Be Filled",
        text: "Please complete all required runner and payment details before submitting.",
        confirmButtonColor: "#059669",
      });
      return;
    }

    setLoading(true);
    try {
      const res = await axios.post(API_ENDPOINTS.MARATHON, {
        ...formData,
        name: formData.name.trim(),
        mobileNumber: formData.mobileNumber.trim(),
        email: formData.email.trim(),
        bloodGroup: formData.bloodGroup || undefined,
        institutionOrOccupation: formData.institutionOrOccupation.trim(),
        presentAddress: formData.presentAddress.trim(),
        senderMobileNumber: formData.senderMobileNumber.trim(),
        transactionId: formData.transactionId.trim().toUpperCase(),
      });

      setSubmittedData(res?.data?.data || formData);
      refetchSummary();
      Swal.fire({
        icon: "success",
        title: "Registration Submitted!",
        text: "Your Victory Day Mini Marathon 2026 registration has been received. Admin will verify your TrxID shortly.",
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      console.error("Marathon registration error:", err);
      Swal.fire({
        icon: "error",
        title: "Submission Failed",
        text:
          err.response?.data?.message ||
          "Could not submit your registration. Please try again.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setLoading(false);
    }
  };

  const isStudent = formData.category === "Student";
  const isRegistrationClosed = summary?.isOpen === false;

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 py-8 transition-colors duration-200 dark:bg-slate-950">
      {/* Subtle Low-Visibility Background Image */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-50 dark:opacity-25"
        style={{ backgroundImage: `url(${marathonBg})` }}
      />
      <SEO
        title="Victory Day Mini Marathon 2026 | Season 02 | RSWA"
        description="Register for RSWA Victory Day Mini Marathon 2026 | Season 02 (18 December 2026) at Tura Road, Rowmari. 5 KM Male & 2 KM Female race categories."
        keywords="RSWA Marathon, Victory Day Mini Marathon 2026, Season 02, Rowmari Marathon, RSWA Sports, Rowmari"
        canonicalPath="/projects/forms/marathon"
      />

      <div className="relative z-10 mx-auto max-w-3xl px-4 sm:px-6">
        {/* Back Link */}
        <div className="mb-4">
          <button
            type="button"
            onClick={() =>
              window.history.length > 1 ? navigate(-1) : navigate("/projects")
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur-md transition-colors hover:bg-white dark:border-slate-700/70 dark:!bg-slate-900/80 dark:text-emerald-300 dark:hover:!bg-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Project</span>
          </button>
        </div>

        {/* Banner Image */}
        {/* <div className="mb-6 overflow-hidden rounded-3xl border border-emerald-500/20 shadow-lg dark:border-emerald-500/15">
          <img
            src={marathonBanner}
            alt="RSWA Presents Victory Day Mini Marathon 2026"
            className="h-44 w-full object-cover sm:h-60"
          />
        </div> */}

        {/* Closed State vs Event Details + Registration Form */}
        {isRegistrationClosed && !submittedData ? (
          <div className="my-6 rounded-3xl border border-amber-300/80 bg-white/85 p-8 text-center shadow-lg backdrop-blur-md dark:border-amber-700/60 dark:!bg-slate-900/80 sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Lock className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              This form is closed. Not accepting requests.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              Marathon registration has been closed by the administrator. New
              submissions are currently disabled.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  window.history.length > 1
                    ? navigate(-1)
                    : navigate("/projects")
                }
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
              >
                Back to Project
              </button>
              <Link
                to="/"
                className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Go Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Event Details Header Card */}
            <div className="mb-6 rounded-3xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur-md dark:border-slate-800/60 dark:!bg-slate-900/65 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
              Season 02 • 2026–27 Executive Committee
            </span>
            <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
              Fee: {registrationFee}৳
            </span>
          </div>

          <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            Victory Day Mini Marathon 2026 | Season 02
          </h1>
          <p className="mt-1 text-sm font-semibold italic text-emerald-700 dark:text-emerald-400">
            &ldquo;বিজয়ের উচ্ছ্বাসে, দৌড়ের ছন্দে, এগিয়ে চলার
            প্রত্যয়ে।&rdquo;
          </p>

          <div className="mt-4 flex flex-wrap gap-4 text-xs font-medium text-slate-600 dark:text-slate-300 sm:text-sm">
            <div className="flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
              <span>Event Date: 18 December 2026</span>
            </div>
            <div className="flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-rose-500" />
              <span>Location: Tura Road, Rowmari</span>
            </div>
          </div>

          {/* Race Categories & Live Slot Counters */}
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-500/15 bg-emerald-50/50 p-4 dark:border-emerald-500/15 dark:bg-emerald-950/25">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  5 KM (Male)
                </h2>
                <span className="shadow-2xs rounded-full px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:!bg-slate-800 dark:text-emerald-300">
                  {maleRemaining} / {maleSlotLimit} left
                </span>
              </div>
              <ul className="mb-0 mt-2 list-none space-y-1.5 pl-0 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>Starting Time: 6:30 AM</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Flag className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    Starting Point: Bholamor (Shapla Chattar), Rowmari
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>
                    No cut-off time • Slot: {maleSlotLimit} Participants
                  </span>
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-rose-500/15 bg-rose-50/50 p-4 dark:border-rose-500/15 dark:bg-rose-950/25">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  2 KM (Female)
                </h2>
                <span className="shadow-2xs rounded-full px-2.5 py-0.5 text-[11px] font-bold text-rose-600 dark:!bg-slate-800 dark:text-rose-300">
                  {femaleRemaining} / {femaleSlotLimit} left
                </span>
              </div>
              <ul className="mb-0 mt-2 list-none space-y-1.5 pl-0 text-xs text-slate-600 dark:text-slate-300">
                <li className="flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span>Starting Time: 6:45 AM</span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Flag className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span>
                    Starting Point: Bholamor (Shapla Chattar), Rowmari
                  </span>
                </li>
                <li className="flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                  <span>
                    No cut-off time • Slot: {femaleSlotLimit} Participants
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* Prizes & Perks */}
          <div className="mt-5 grid grid-cols-1 gap-4 border-t border-slate-200/60 pt-4 text-xs text-slate-600 dark:border-slate-800/60 dark:text-slate-300 sm:grid-cols-2">
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Trophy className="h-4 w-4 text-amber-500" />
                Podium Prizes
              </h3>
              <ul className="mb-0 list-disc space-y-1.5 pl-4">
                <li>
                  <strong className="font-semibold text-slate-800 dark:text-slate-100">
                    5 KM (Male):
                  </strong>{" "}
                  Top 3 finishers will receive winner prizes and special gifts.
                </li>
                <li>
                  <strong className="font-semibold text-slate-800 dark:text-slate-100">
                    2 KM (Female):
                  </strong>{" "}
                  Top 3 finishers will receive winner prizes and special gifts.
                </li>
              </ul>
            </div>
            <div>
              <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold text-slate-800 dark:text-slate-100">
                <Gift className="h-4 w-4 text-emerald-600" />
                What Every Runner Will Receive
              </h3>
              <ul className="mb-0 grid list-disc grid-cols-2 gap-x-4 gap-y-1.5 pl-4">
                <li>Finisher Medal</li>
                <li>Official Event T-shirt</li>
                <li>Race Bib</li>
                <li>E-Certificate</li>
                <li>Hydration &amp; Medical Support</li>
                <li>Post-Race Refreshments</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Success Screen or Registration Form */}
        {submittedData ? (
          <div className="rounded-3xl border border-emerald-500/20 bg-white/75 p-8 text-center shadow-sm backdrop-blur-md dark:border-emerald-500/15 dark:!bg-slate-900/65">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Registration Received!
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Thank you,{" "}
              <strong className="text-slate-900 dark:text-white">
                {submittedData.name}
              </strong>
              . Your registration for{" "}
              <strong>
                {submittedData.gender === "Male"
                  ? "5 KM (Male)"
                  : "2 KM (Female)"}
              </strong>{" "}
              is pending TrxID verification (
              <span className="font-mono font-bold">
                {submittedData.transactionId}
              </span>
              ).
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmittedData(null);
                  setFormData((prev) => ({
                    ...prev,
                    name: "",
                    mobileNumber: "",
                    bloodGroup: "",
                    gender: formData.gender,
                    tShirtSize: "",
                    email: "",
                    institutionOrOccupation: "",
                    presentAddress: "",
                    senderMobileNumber: "",
                    transactionId: "",
                  }));
                  lastCheckedPhoneRef.current = "";
                  setLookupStatus("idle");
                }}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
              >
                Register Another Runner
              </button>
              <Link
                to="/"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline transition-colors hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                Go Home
              </Link>
            </div>
          </div>
        ) : (
          <form
            onSubmit={handleSubmit}
            className="/75 space-y-6 rounded-3xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur-md dark:border-slate-800/60 dark:!bg-slate-900/65 sm:p-8"
          >
            {/* Category Selection */}
            <div>
              <label className="mb-2.5 block text-sm font-bold text-slate-800 dark:text-slate-100">
                Select Category <span className="text-rose-500">*</span>
              </label>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                {CATEGORIES.map((cat) => {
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
                onChange={handleChange}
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
                    Matched an existing Blood Bank record — your available
                    details were auto-filled.
                  </span>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  label="Name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  icon={User}
                  required
                />
                <SelectField
                  label="Blood Group (Optional)"
                  name="bloodGroup"
                  value={formData.bloodGroup}
                  onChange={handleChange}
                  options={BLOOD_GROUP_OPTIONS}
                  placeholder="Select Blood Group"
                  icon={Droplet}
                />
              </div>

              {/* Gender Radio */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Gender &amp; Race Category{" "}
                  <span className="text-rose-500">*</span>
                </label>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {[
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
                  ].map((g) => {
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
                onChange={handleChange}
                placeholder="you@example.com"
                icon={Mail}
                required
              />

              {isStudent && (
                <InputField
                  label={
                    isStudent
                      ? "Academin Institution"
                      : "Designation / Occupation"
                  }
                  name="institutionOrOccupation"
                  value={formData.institutionOrOccupation}
                  onChange={handleChange}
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
                onChange={handleChange}
                placeholder="e.g., Rowmari, Kurigram"
                icon={MapPin}
                required
              />
            </div>

            {/* Payment Section */}
            <div className="space-y-4 border-t border-slate-200/60 pt-5 dark:border-slate-800/60">
              <div>
                <h2 className="text-base font-bold text-slate-900 dark:text-white">
                  Payment Method (Send Money {registrationFee}৳){" "}
                  <span className="text-rose-500">*</span>
                </h2>
                <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                  Send Money {registrationFee}৳ to one of the numbers below and
                  enter your Sender Number &amp; Transaction ID (TrxID).
                </p>
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                {PAYMENT_METHODS.map((method) => {
                  const active = formData.paymentMethod === method;
                  const num = paymentNumbers[method] || "N/A";
                  return (
                    <div
                      key={method}
                      onClick={() =>
                        setFormData((prev) => ({
                          ...prev,
                          paymentMethod: method,
                        }))
                      }
                      className={`cursor-pointer rounded-xl border p-3 transition-all ${
                        active
                          ? "border-emerald-500/60 bg-emerald-50/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40"
                          : "border-slate-200/70 bg-slate-50/60 hover:bg-slate-100/70 dark:border-slate-800/60 dark:bg-slate-800/40 dark:hover:bg-slate-800/70"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-900 dark:text-white">
                          {method}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCopyNumber(method, num);
                          }}
                          className="rounded p-1 text-slate-400 hover:bg-slate-200 hover:text-slate-700 dark:hover:bg-slate-700"
                          title={`Copy ${method} number`}
                        >
                          {copiedMethod === method ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                      <div className="mt-1 font-mono text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                        {num}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <InputField
                  label="Sender's Mobile Number"
                  name="senderMobileNumber"
                  type="tel"
                  value={formData.senderMobileNumber}
                  onChange={handleChange}
                  placeholder="Number used to send money"
                  icon={Phone}
                  required
                />
                <InputField
                  label="Transaction ID [TrxID]"
                  name="transactionId"
                  value={formData.transactionId}
                  onChange={handleChange}
                  placeholder="e.g., BKH9X23A1P"
                  icon={CreditCard}
                  required
                />
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={loading || isRegistrationClosed}
              className="w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isRegistrationClosed
                ? "Registration Closed"
                : loading
                  ? "Submitting Registration..."
                  : `Submit Registration (${registrationFee}৳)`}
            </button>
          </form>
        )}
          </>
        )}
      </div>
    </div>
  );
};

export default MarathonForm;


