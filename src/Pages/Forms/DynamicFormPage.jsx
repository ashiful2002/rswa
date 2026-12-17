import { useEffect, useRef, useState } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import Swal from "sweetalert2";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ImagePlus,
  Loader2,
  Lock,
  Phone,
} from "lucide-react";
import SEO from "../../Components/shared/SEO";
import { API_ENDPOINTS } from "../../config/api";
import { InputField, SelectField } from "../../Components/shared/FormFields";
import { uploadToImgBB } from "../../utils/uploadImage";
import marathonBg from "../../assets/marathon-bg.jpg";

const DynamicFormPage = () => {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [responses, setResponses] = useState({});
  const [paymentMethod, setPaymentMethod] = useState("bKash");
  const [senderMobileNumber, setSenderMobileNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [copiedMethod, setCopiedMethod] = useState("");
  const [uploadingKey, setUploadingKey] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lookupStatus, setLookupStatus] = useState("idle");
  const lastCheckedPhoneRef = useRef("");

  const {
    data: form,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["publicDynamicForm", slug],
    queryFn: async () => {
      const res = await axios.get(`${API_ENDPOINTS.FORMS}/public/${slug}`);
      return res?.data?.data || null;
    },
    enabled: Boolean(slug),
  });

  // Blood Bank phone auto-fill if enabled on form
  const phoneField = form?.fields?.find((f) => f.type === "phone");
  const phoneValue = phoneField ? String(responses[phoneField.key] || "") : "";

  useEffect(() => {
    if (!form?.settings?.enableBloodBankLookup || !phoneField) return;
    const digits = phoneValue.replace(/\D/g, "");
    if (digits.length < 10) {
      setLookupStatus("idle");
      return;
    }
    if (lastCheckedPhoneRef.current === digits) return;

    const timer = setTimeout(async () => {
      lastCheckedPhoneRef.current = digits;
      setLookupStatus("checking");
      try {
        const res = await axios.get(
          `${API_ENDPOINTS.BLOOD_GROUP}/lookup?phone=${encodeURIComponent(phoneValue.trim())}`,
        );
        const donor = res?.data?.data;
        if (donor) {
          setResponses((prev) => {
            const next = { ...prev };
            for (const f of form.fields || []) {
              if (/name/i.test(f.key) || /name/i.test(f.label)) {
                if (!next[f.key] && donor.name) next[f.key] = donor.name;
              }
              if (/blood/i.test(f.key) || /blood/i.test(f.label)) {
                if (!next[f.key] && donor.bloodGroup)
                  next[f.key] = donor.bloodGroup;
              }
              if (/address/i.test(f.key) || /address/i.test(f.label)) {
                if (!next[f.key] && donor.presentAddress)
                  next[f.key] = donor.presentAddress;
              }
            }
            return next;
          });
          setLookupStatus("found");
        } else {
          setLookupStatus("idle");
        }
      } catch {
        setLookupStatus("idle");
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [phoneValue, form, phoneField]);

  const handleCopyNumber = async (method, num) => {
    if (!num) return;
    try {
      await navigator.clipboard.writeText(num);
      setCopiedMethod(method);
      setTimeout(() => setCopiedMethod(""), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleImageUpload = async (fieldKey, file) => {
    if (!file) return;
    setUploadingKey(fieldKey);
    try {
      const url = await uploadToImgBB(file);
      if (url) {
        setResponses((prev) => ({ ...prev, [fieldKey]: url }));
      }
    } catch (err) {
      Swal.fire(
        "Upload Failed",
        err?.message || "Could not upload image.",
        "error",
      );
    } finally {
      setUploadingKey("");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form) return;

    setSubmitting(true);
    try {
      await axios.post(`${API_ENDPOINTS.FORMS}/public/${slug}/submit`, {
        responses,
        ...(form.settings?.requirePayment
          ? {
              paymentMethod,
              senderMobileNumber: senderMobileNumber.trim(),
              transactionId: transactionId.trim().toUpperCase(),
            }
          : {}),
      });
      setSubmitted(true);
      Swal.fire(
        "Submitted!",
        "Your form response has been recorded.",
        "success",
      );
    } catch (err) {
      Swal.fire(
        "Submission Failed",
        err.response?.data?.message || "Please check all required fields.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 px-4 py-10 dark:bg-slate-950">
        <div className="mx-auto max-w-2xl space-y-4">
          <div className="h-32 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
          <div className="h-96 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        </div>
      </div>
    );
  }

  if (isError || !form) {
    return (
      <div className="min-h-[70vh] bg-slate-50 px-4 py-16 dark:bg-slate-950">
        <div className="mx-auto max-w-lg rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm dark:border-slate-800 dark:!bg-slate-900">
          <h1 className="text-xl font-bold text-slate-900 dark:text-white">
            Form Not Found
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This form may have been unpublished or removed.
          </p>
          <Link
            to="/"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white no-underline hover:bg-emerald-700"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Go Home</span>
          </Link>
        </div>
      </div>
    );
  }

  const slotLimit = form.settings?.slotLimit || 0;
  const isSlotFull = slotLimit > 0 && (form.submissionCount || 0) >= slotLimit;
  const isClosed = !form.isOpen || isSlotFull;
  const paymentNumbers = form.settings?.paymentNumbers || {};
  const activePaymentMethods = ["bKash", "Nagad", "Rocket"].filter(
    (m) => paymentNumbers[m],
  );

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50 py-8 dark:bg-slate-950">
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-0 bg-cover bg-center bg-no-repeat opacity-40 dark:opacity-20"
        style={{ backgroundImage: `url(${marathonBg})` }}
      />
      <SEO
        title={`${form.title} | RSWA`}
        description={form.description || form.title}
        canonicalPath={`/forms/${form.slug}`}
      />

      <div className="relative z-10 mx-auto max-w-2xl space-y-5 px-4 sm:px-6">
        <button
          type="button"
          onClick={() =>
            window.history.length > 1 ? navigate(-1) : navigate("/")
          }
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white/85 px-3.5 py-2 text-xs font-semibold text-emerald-700 shadow-sm backdrop-blur-md hover:bg-white dark:border-slate-700/70 dark:!bg-slate-900/80 dark:text-emerald-300"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back</span>
        </button>

        {isClosed && !submitted ? (
          <div className="rounded-3xl border border-amber-300/80 bg-white/85 p-8 text-center shadow-lg backdrop-blur-md dark:border-amber-700/60 dark:!bg-slate-900/80 sm:p-12">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-amber-100 text-amber-600 dark:bg-amber-950/70 dark:text-amber-400">
              <Lock className="h-8 w-8" />
            </div>
            <h1 className="mt-5 text-xl font-extrabold text-slate-900 dark:text-white sm:text-2xl">
              This form is closed. Not accepting requests.
            </h1>
            <p className="mx-auto mt-3 max-w-md text-sm text-slate-600 dark:text-slate-300">
              {isSlotFull
                ? "Maximum registration slots have been filled."
                : "This form has been closed by the administrator."}
            </p>
          </div>
        ) : submitted ? (
          <div className="rounded-3xl border border-emerald-500/20 bg-white/85 p-8 text-center shadow-sm backdrop-blur-md dark:border-emerald-500/15 dark:!bg-slate-900/80">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white">
              Submission Received!
            </h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              Thank you for submitting <strong>{form.title}</strong>.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setResponses({});
                  setSenderMobileNumber("");
                  setTransactionId("");
                }}
                className="rounded-xl bg-emerald-600 px-5 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700"
              >
                Submit Another Response
              </button>
              <Link
                to="/"
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-xs font-semibold text-slate-700 no-underline hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                Go Home
              </Link>
            </div>
          </div>
        ) : (
          <>
            <div className="rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur-md dark:border-slate-800/60 dark:!bg-slate-900/70 sm:p-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                {slotLimit > 0 && (
                  <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
                    {Math.max(0, slotLimit - (form.submissionCount || 0))} /{" "}
                    {slotLimit} slots left
                  </span>
                )}
                {form.settings?.requirePayment && (
                  <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700 dark:bg-amber-950/60 dark:text-amber-300">
                    Fee: {form.settings.fee}৳
                  </span>
                )}
              </div>
              <h1 className="mt-3 text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
                {form.title}
              </h1>
              {form.description && (
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {form.description}
                </p>
              )}
            </div>

            <form
              onSubmit={handleSubmit}
              className="space-y-5 rounded-3xl border border-slate-200/70 bg-white/80 p-6 shadow-sm backdrop-blur-md dark:border-slate-800/60 dark:!bg-slate-900/70 sm:p-8"
            >
              {(form.fields || []).map((field) => {
                const val = responses[field.key] ?? "";

                if (field.type === "select") {
                  return (
                    <SelectField
                      key={field.key}
                      label={field.label}
                      name={field.key}
                      value={val}
                      onChange={(e) =>
                        setResponses((p) => ({
                          ...p,
                          [field.key]: e.target.value,
                        }))
                      }
                      options={field.options || []}
                      placeholder={field.placeholder || `Select ${field.label}`}
                      required={field.required}
                    />
                  );
                }

                if (field.type === "radio") {
                  return (
                    <div key={field.key}>
                      <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-rose-500">*</span>
                        )}
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {(field.options || []).map((opt) => {
                          const active = val === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() =>
                                setResponses((p) => ({
                                  ...p,
                                  [field.key]: opt,
                                }))
                              }
                              className={`rounded-xl border px-4 py-2 text-xs font-bold transition-all ${
                                active
                                  ? "border-emerald-500/60 bg-emerald-50 text-emerald-700 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                                  : "border-slate-200/70 bg-slate-50/60 text-slate-700 hover:bg-slate-100 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                if (field.type === "checkbox") {
                  const selectedArr = Array.isArray(val) ? val : [];
                  return (
                    <div key={field.key}>
                      <label className="mb-2 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-rose-500">*</span>
                        )}
                      </label>
                      <div className="flex flex-wrap gap-2.5">
                        {(field.options || []).map((opt) => {
                          const checked = selectedArr.includes(opt);
                          return (
                            <label
                              key={opt}
                              className={`flex cursor-pointer items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                                checked
                                  ? "border-emerald-500/60 bg-emerald-50 text-emerald-700 dark:border-emerald-500/50 dark:bg-emerald-950/40 dark:text-emerald-300"
                                  : "border-slate-200 bg-slate-50/60 text-slate-700 dark:border-slate-800 dark:bg-slate-800/40 dark:text-slate-200"
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => {
                                  const next = checked
                                    ? selectedArr.filter((i) => i !== opt)
                                    : [...selectedArr, opt];
                                  setResponses((p) => ({
                                    ...p,
                                    [field.key]: next,
                                  }));
                                }}
                                className="h-3.5 w-3.5 rounded text-emerald-600"
                              />
                              <span>{opt}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                if (field.type === "textarea") {
                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-rose-500">*</span>
                        )}
                      </label>
                      <textarea
                        rows={3}
                        required={field.required}
                        value={val}
                        onChange={(e) =>
                          setResponses((p) => ({
                            ...p,
                            [field.key]: e.target.value,
                          }))
                        }
                        placeholder={field.placeholder || ""}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800/60 dark:text-white"
                      />
                    </div>
                  );
                }

                if (field.type === "image") {
                  return (
                    <div key={field.key}>
                      <label className="mb-1.5 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                        {field.label}{" "}
                        {field.required && (
                          <span className="text-rose-500">*</span>
                        )}
                      </label>
                      <div className="flex flex-wrap items-center gap-3">
                        {val && (
                          <img
                            src={val}
                            alt="Uploaded"
                            className="h-16 w-16 rounded-xl object-cover"
                          />
                        )}
                        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {uploadingKey === field.key ? (
                            <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                          ) : (
                            <ImagePlus className="h-4 w-4 text-emerald-600" />
                          )}
                          <span>
                            {uploadingKey === field.key
                              ? "Uploading..."
                              : val
                                ? "Change Photo"
                                : "Upload Photo"}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                              handleImageUpload(field.key, e.target.files?.[0])
                            }
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  );
                }

                const inputType =
                  field.type === "phone"
                    ? "tel"
                    : ["email", "number", "date"].includes(field.type)
                      ? field.type
                      : "text";

                return (
                  <div key={field.key} className="space-y-1.5">
                    <InputField
                      label={field.label}
                      name={field.key}
                      type={inputType}
                      value={val}
                      onChange={(e) =>
                        setResponses((p) => ({
                          ...p,
                          [field.key]: e.target.value,
                        }))
                      }
                      placeholder={field.placeholder || ""}
                      required={field.required}
                    />
                    {field.type === "phone" && lookupStatus === "found" && (
                      <p className="rounded-xl bg-emerald-50 px-3 py-1.5 text-[11px] font-medium text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300">
                        Matched Blood Bank record — details auto-filled.
                      </p>
                    )}
                  </div>
                );
              })}

              {form.settings?.requirePayment && (
                <div className="space-y-4 border-t border-slate-200/60 pt-5 dark:border-slate-800/60">
                  <div>
                    <h2 className="text-base font-bold text-slate-900 dark:text-white">
                      Payment Method (Send Money {form.settings.fee}৳){" "}
                      <span className="text-rose-500">*</span>
                    </h2>
                    <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                      Send Money {form.settings.fee}৳ and enter your Sender
                      Number &amp; Transaction ID.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    {(activePaymentMethods.length > 0
                      ? activePaymentMethods
                      : ["bKash", "Nagad"]
                    ).map((method) => {
                      const active = paymentMethod === method;
                      const num = paymentNumbers[method] || "N/A";
                      return (
                        <div
                          key={method}
                          onClick={() => setPaymentMethod(method)}
                          className={`cursor-pointer rounded-xl border p-3 transition-all ${
                            active
                              ? "border-emerald-500/60 bg-emerald-50/70 ring-2 ring-emerald-500/15 dark:border-emerald-500/50 dark:bg-emerald-950/40"
                              : "border-slate-200/70 bg-slate-50/60 dark:border-slate-800/60 dark:bg-slate-800/40"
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
                              className="rounded p-1 text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700"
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
                      value={senderMobileNumber}
                      onChange={(e) => setSenderMobileNumber(e.target.value)}
                      placeholder="Number used to send money"
                      icon={Phone}
                      required
                    />
                    <InputField
                      label="Transaction ID [TrxID]"
                      name="transactionId"
                      value={transactionId}
                      onChange={(e) => setTransactionId(e.target.value)}
                      placeholder="e.g. BKH9X23A1P"
                      icon={CreditCard}
                      required
                    />
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || Boolean(uploadingKey)}
                className="w-full rounded-2xl bg-emerald-600 py-3.5 text-sm font-bold text-white shadow-md shadow-emerald-600/20 transition-all hover:bg-emerald-700 disabled:opacity-60"
              >
                {submitting ? "Submitting..." : "Submit Form"}
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

export default DynamicFormPage;
