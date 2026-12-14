import { useEffect, useRef, useState } from "react";
import axios from "axios";
import Swal from "sweetalert2";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import SEO from "../../Components/shared/SEO";
import { API_ENDPOINTS } from "../../config/api";
import marathonBg from "../../assets/marathon-bg.jpg";
import { normalizeBloodGroup } from "../../Components/Marathon/marathonConstants";
import MarathonClosedCard from "../../Components/Marathon/MarathonClosedCard";
import MarathonEventHeader from "../../Components/Marathon/MarathonEventHeader";
import MarathonSuccessCard from "../../Components/Marathon/MarathonSuccessCard";
import MarathonRunnerFields from "../../Components/Marathon/MarathonRunnerFields";
import MarathonPaymentSection from "../../Components/Marathon/MarathonPaymentSection";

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

  const allowedCategories = summary?.allowedCategories?.length
    ? summary.allowedCategories
    : ["Student", "Advisor RSWA", "General People"];

  useEffect(() => {
    if (!allowedCategories.includes(formData.category)) {
      setFormData((prev) => ({
        ...prev,
        category: allowedCategories[0],
      }));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [summary?.allowedCategories]);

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
          <MarathonClosedCard
            onBack={() =>
              window.history.length > 1 ? navigate(-1) : navigate("/projects")
            }
          />
        ) : (
          <>
            <MarathonEventHeader
              registrationFee={registrationFee}
              maleRemaining={maleRemaining}
              maleSlotLimit={maleSlotLimit}
              femaleRemaining={femaleRemaining}
              femaleSlotLimit={femaleSlotLimit}
            />

            {/* Success Screen or Registration Form */}
            {submittedData ? (
              <MarathonSuccessCard
                submittedData={submittedData}
                onReset={() => {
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
              />
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-6 rounded-3xl border border-slate-200/70 bg-white/75 p-6 shadow-sm backdrop-blur-md dark:border-slate-800/60 dark:!bg-slate-900/65 sm:p-8"
              >
                <MarathonRunnerFields
                  formData={formData}
                  setFormData={setFormData}
                  onChange={handleChange}
                  registrationFee={registrationFee}
                  lookupStatus={lookupStatus}
                  maleRemaining={maleRemaining}
                  femaleRemaining={femaleRemaining}
                  isStudent={isStudent}
                  allowedCategories={allowedCategories}
                />

                <MarathonPaymentSection
                  registrationFee={registrationFee}
                  paymentNumbers={paymentNumbers}
                  formData={formData}
                  setFormData={setFormData}
                  copiedMethod={copiedMethod}
                  onCopyNumber={handleCopyNumber}
                  onChange={handleChange}
                />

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


