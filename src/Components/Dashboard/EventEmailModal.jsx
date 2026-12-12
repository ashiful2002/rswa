import { useEffect, useRef, useState } from "react";
import {
  Mail,
  X,
  Eye,
  Edit3,
  Send,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
} from "lucide-react";
import Swal from "sweetalert2";
import useAxiosSecure from "../../hooks/useAxiosSecure/useAxiosSecure";

const renderPreviewText = (template = "", variables = {}) =>
  String(template).replace(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key) => {
    const val = variables[key];
    return val !== undefined && val !== null && val !== "" ? String(val) : `{{${key}}}`;
  });

const EventEmailModal = ({
  isOpen,
  onClose,
  endpoint,
  eventTitle,
  filters = {},
  filterSummary = [],
  recipientCount = 0,
  templates = [],
  placeholders = [],
  sampleData = {},
}) => {
  const axiosSecure = useAxiosSecure();
  const textareaRef = useRef(null);

  const [selectedTemplateId, setSelectedTemplateId] = useState("custom");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [campaignKey, setCampaignKey] = useState("");
  const [skipAlreadySent, setSkipAlreadySent] = useState(true);
  const [previewMode, setPreviewMode] = useState(false);
  const [sending, setSending] = useState(false);
  const [deliveryReport, setDeliveryReport] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const firstTemplate = templates[0];
    if (firstTemplate) {
      setSelectedTemplateId(firstTemplate.id);
      setSubject(firstTemplate.subject || "");
      setMessage(firstTemplate.message || "");
    } else {
      setSelectedTemplateId("custom");
      setSubject("");
      setMessage("");
    }
    setCampaignKey("");
    setSkipAlreadySent(true);
    setPreviewMode(false);
    setDeliveryReport(null);
  }, [isOpen, templates]);

  if (!isOpen) return null;

  const handleSelectTemplate = (tpl) => {
    setSelectedTemplateId(tpl.id);
    setSubject(tpl.subject || "");
    setMessage(tpl.message || "");
    setDeliveryReport(null);
  };

  const insertPlaceholder = (key) => {
    const token = `{{${key}}}`;
    const el = textareaRef.current;
    if (!el || previewMode) {
      setMessage((prev) => `${prev}${prev && !prev.endsWith(" ") ? " " : ""}${token}`);
      return;
    }

    const start = el.selectionStart ?? message.length;
    const end = el.selectionEnd ?? message.length;
    const next = message.slice(0, start) + token + message.slice(end);
    setMessage(next);

    requestAnimationFrame(() => {
      el.focus();
      const cursor = start + token.length;
      el.setSelectionRange(cursor, cursor);
    });
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Content",
        text: "Please enter both subject and message before sending.",
        confirmButtonColor: "#059669",
      });
      return;
    }

    if (recipientCount === 0) {
      Swal.fire({
        icon: "info",
        title: "No Recipients",
        text: "No participants match the current filters.",
        confirmButtonColor: "#059669",
      });
      return;
    }

    const confirm = await Swal.fire({
      title: "Send Personalized Emails?",
      text: `This will send personalized emails to up to ${recipientCount} matched recipient(s).`,
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Yes, Send Now",
    });

    if (!confirm.isConfirmed) return;

    setSending(true);
    setDeliveryReport(null);

    try {
      const res = await axiosSecure.post(endpoint, {
        filters,
        subject: subject.trim(),
        message,
        campaignKey: campaignKey.trim() || undefined,
        skipAlreadySent,
      });

      const report = res?.data?.data || null;
      setDeliveryReport(report);

      Swal.fire({
        icon: "success",
        title: "Emails Processed",
        text:
          res?.data?.message ||
          `Sent: ${report?.sentCount ?? 0}, Skipped: ${report?.skippedCount ?? 0}, Failed: ${report?.failedCount ?? 0}`,
        confirmButtonColor: "#059669",
      });
    } catch (err) {
      console.error("Send event email error:", err);
      Swal.fire({
        icon: "error",
        title: "Email Sending Failed",
        text:
          err.response?.data?.message ||
          "Could not send emails. Check SMTP configuration or permissions.",
        confirmButtonColor: "#dc2626",
      });
    } finally {
      setSending(false);
    }
  };

  const previewSubject = renderPreviewText(subject, sampleData);
  const previewMessage = renderPreviewText(message, sampleData);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={() => !sending && onClose()}
        className="backdrop-blur-xs fixed inset-0 bg-slate-900/60"
      />

      <div className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-white p-5 shadow-2xl dark:border-slate-800 dark:!bg-slate-900 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-sm">
              <Mail className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                Send Email — {eventTitle}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Super Admin personalized email dispatch for filtered participants
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={sending}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 disabled:opacity-50 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Active Filter Summary & Recipient Count */}
        <div className="mt-4 rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/25">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
              Active Audience Filters
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                recipientCount > 0
                  ? "bg-emerald-600 text-white"
                  : "bg-amber-100 text-amber-800 dark:bg-amber-900/50 dark:text-amber-300"
              }`}
            >
              {recipientCount} Matched Recipient{recipientCount === 1 ? "" : "s"}
            </span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {filterSummary.length > 0 ? (
              filterSummary.map((item) => (
                <span
                  key={item}
                  className="rounded-lg border border-emerald-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-slate-700 dark:border-emerald-800/60 dark:bg-slate-900 dark:text-slate-300"
                >
                  {item}
                </span>
              ))
            ) : (
              <span className="text-[11px] text-slate-500 dark:text-slate-400">
                All participants (no extra filter applied)
              </span>
            )}
          </div>
        </div>

        {/* Preset Templates */}
        {templates.length > 0 && (
          <div className="mt-4">
            <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <Sparkles className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Preset Templates</span>
            </label>
            <div className="flex flex-wrap gap-2">
              {templates.map((tpl) => {
                const active = selectedTemplateId === tpl.id;
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleSelectTemplate(tpl)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                      active
                        ? "border-emerald-500 bg-emerald-600 text-white shadow-sm"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {tpl.label}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Compose / Preview Mode Toggle */}
        <div className="mt-4 flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setPreviewMode(false)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                !previewMode
                  ? "bg-slate-900 text-white dark:bg-emerald-600"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <Edit3 className="h-3.5 w-3.5" />
              <span>Compose</span>
            </button>
            <button
              type="button"
              onClick={() => setPreviewMode(true)}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                previewMode
                  ? "bg-slate-900 text-white dark:bg-emerald-600"
                  : "text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              <span>Live Preview</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSend} className="mt-4 space-y-4 text-xs">
          {!previewMode ? (
            <>
              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                  Subject *
                </label>
                <input
                  type="text"
                  required
                  value={subject}
                  onChange={(e) => {
                    setSelectedTemplateId("custom");
                    setSubject(e.target.value);
                  }}
                  placeholder="Enter email subject..."
                  className="w-full rounded-xl border border-slate-200 px-3 py-2.5 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              {/* Clickable Placeholder Chips */}
              {placeholders.length > 0 && (
                <div>
                  <p className="mb-1.5 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                    Click to insert dynamic participant fields:
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {placeholders.map((ph) => (
                      <button
                        key={ph.key}
                        type="button"
                        onClick={() => insertPlaceholder(ph.key)}
                        className="rounded-lg border border-emerald-200 bg-emerald-50/70 px-2 py-1 text-[11px] font-semibold text-emerald-700 transition-colors hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                        title={`Insert {{${ph.key}}}`}
                      >
                        {`{{${ph.key}}}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                  Message *
                </label>
                <textarea
                  ref={textareaRef}
                  rows={7}
                  required
                  value={message}
                  onChange={(e) => {
                    setSelectedTemplateId("custom");
                    setMessage(e.target.value);
                  }}
                  placeholder="Write your personalized message..."
                  className="w-full rounded-xl border border-slate-200 p-3 text-xs leading-relaxed text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800/40 sm:grid-cols-2 sm:items-center">
                <div>
                  <label className="mb-1 block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                    Campaign Key (Optional)
                  </label>
                  <input
                    type="text"
                    value={campaignKey}
                    onChange={(e) => setCampaignKey(e.target.value)}
                    placeholder="Auto-generated from subject if empty"
                    className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                  />
                </div>
                <label className="flex cursor-pointer items-center gap-2 pt-2 text-xs font-medium text-slate-700 dark:text-slate-300 sm:pt-4">
                  <input
                    type="checkbox"
                    checked={skipAlreadySent}
                    onChange={(e) => setSkipAlreadySent(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <span>Skip already emailed for this campaign</span>
                </label>
              </div>
            </>
          ) : (
            /* Live Preview */
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                Sample Participant Preview
              </p>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="border-b-2 border-emerald-500 pb-3">
                  <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400">
                    {eventTitle}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Subject: {previewSubject || "(No subject)"}
                  </p>
                </div>
                <div className="mt-4 whitespace-pre-line text-xs leading-relaxed text-slate-700 dark:text-slate-200">
                  {previewMessage || "(No message content)"}
                </div>
                <div className="mt-5 border-t border-slate-100 pt-3 text-[11px] text-slate-500 dark:border-slate-800 dark:text-slate-400">
                  Warm regards,
                  <br />
                  <strong className="text-slate-700 dark:text-slate-200">
                    Rowmari Students Welfare Association (RSWA)
                  </strong>
                </div>
              </div>
            </div>
          )}

          {/* Delivery Report */}
          {deliveryReport && (
            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <div className="mb-2 flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-white">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>Delivery Report</span>
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                <div className="rounded-xl bg-white p-2.5 text-center dark:bg-slate-900">
                  <p className="text-[10px] text-slate-500">Matched</p>
                  <p className="text-sm font-bold text-slate-800 dark:text-white">
                    {deliveryReport.totalMatched ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-emerald-50 p-2.5 text-center dark:bg-emerald-950/50">
                  <p className="text-[10px] text-emerald-700 dark:text-emerald-300">
                    Sent
                  </p>
                  <p className="text-sm font-bold text-emerald-700 dark:text-emerald-300">
                    {deliveryReport.sentCount ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-amber-50 p-2.5 text-center dark:bg-amber-950/50">
                  <p className="text-[10px] text-amber-700 dark:text-amber-300">
                    Skipped
                  </p>
                  <p className="text-sm font-bold text-amber-700 dark:text-amber-300">
                    {deliveryReport.skippedCount ?? 0}
                  </p>
                </div>
                <div className="rounded-xl bg-rose-50 p-2.5 text-center dark:bg-rose-950/50">
                  <p className="text-[10px] text-rose-700 dark:text-rose-300">
                    Failed
                  </p>
                  <p className="text-sm font-bold text-rose-700 dark:text-rose-300">
                    {deliveryReport.failedCount ?? 0}
                  </p>
                </div>
              </div>

              {Array.isArray(deliveryReport.failedRecipients) &&
                deliveryReport.failedRecipients.length > 0 && (
                  <div className="mt-3 rounded-xl border border-rose-200 bg-rose-50/70 p-2.5 text-[11px] text-rose-700 dark:border-rose-900/60 dark:bg-rose-950/30 dark:text-rose-300">
                    <p className="mb-1 flex items-center gap-1 font-bold">
                      <AlertTriangle className="h-3.5 w-3.5" />
                      <span>Failed Recipients:</span>
                    </p>
                    <ul className="max-h-24 list-disc space-y-0.5 overflow-y-auto pl-4">
                      {deliveryReport.failedRecipients.map((item, idx) => (
                        <li key={idx}>
                          {item.email} — {item.error}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
            </div>
          )}

          {/* Footer Buttons */}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              disabled={sending}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Close
            </button>
            <button
              type="submit"
              disabled={sending || recipientCount === 0}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700 disabled:opacity-60"
            >
              {sending ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Sending...</span>
                </>
              ) : (
                <>
                  <Send className="h-3.5 w-3.5" />
                  <span>Send Email</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EventEmailModal;
