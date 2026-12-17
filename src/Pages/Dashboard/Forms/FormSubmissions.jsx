import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Link, useParams } from "react-router-dom";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  ArrowLeft,
  ArrowUpDown,
  CheckCircle2,
  FileDown,
  Mail,
  RefreshCw,
  Search,
  Trash2,
  XCircle,
} from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import useDebounce from "../../../hooks/useDebounce";
import Pagination from "../../../Components/shared/Pagination";
import EventEmailModal from "../../../Components/Dashboard/EventEmailModal";
import { formatDonorDate } from "../../../utils/formatDonorDate";

const STATUS_BADGES = {
  verified:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  pending:
    "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  rejected: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

const formatCellValue = (val) => {
  if (val === undefined || val === null || val === "") return "—";
  if (Array.isArray(val)) return val.join(", ") || "—";
  if (typeof val === "string" && /^https?:\/\/.+\.(png|jpg|jpeg|webp|gif)/i.test(val)) {
    return val;
  }
  return String(val);
};

const FormSubmissions = () => {
  const { id } = useParams();
  const axiosSecure = useAxiosSecure();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [exportingPDF, setExportingPDF] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const {
    data: response,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [
      "dynamicFormSubmissions",
      id,
      { search: debouncedSearch, statusFilter, sortOrder, page, limit },
    ],
    queryFn: async () => {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.FORMS}/${id}/submissions`,
        {
          params: {
            search: debouncedSearch,
            paymentStatus: statusFilter,
            sortOrder,
            page,
            limit,
          },
        },
      );
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const form = response?.form || null;
  const fields = form?.fields || [];
  const submissions = response?.data || [];
  const total = response?.meta?.total ?? 0;
  const totalPages = response?.meta?.totalPages ?? 1;
  const requirePayment = Boolean(form?.settings?.requirePayment);

  const handleStatusChange = async (sub, nextStatus) => {
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.FORMS}/${id}/submissions/${sub._id}/status`,
        { paymentStatus: nextStatus },
      );
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update status.",
        "error",
      );
    }
  };

  const handleDelete = async (sub) => {
    const confirm = await Swal.fire({
      title: "Delete Submission?",
      text: "This submission will be permanently removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      await axiosSecure.delete(
        `${API_ENDPOINTS.FORMS}/${id}/submissions/${sub._id}`,
      );
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to delete submission.",
        "error",
      );
    }
  };

  const handleExportPDF = async () => {
    setExportingPDF(true);
    try {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.FORMS}/${id}/submissions`,
        {
          params: {
            search: debouncedSearch,
            paymentStatus: statusFilter,
            sortOrder: "asc",
            page: 1,
            limit: 500,
          },
        },
      );
      const rows = res?.data?.data || [];
      if (rows.length === 0) {
        Swal.fire("No Data", "No submissions match current filters.", "info");
        return;
      }

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });
      doc.setFillColor(5, 150, 105);
      doc.rect(0, 0, 297, 20, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(13);
      doc.setFont("helvetica", "bold");
      doc.text(form?.title || "Form Submissions Report", 14, 12);

      const exportFields = fields.slice(0, 7);
      const head = [
        "#",
        ...exportFields.map((f) => f.label),
        ...(requirePayment ? ["Method", "TrxID", "Status"] : []),
      ];
      const body = rows.map((r, i) => [
        i + 1,
        ...exportFields.map((f) => formatCellValue(r.responses?.[f.key])),
        ...(requirePayment
          ? [r.paymentMethod || "", r.transactionId || "", r.paymentStatus || ""]
          : []),
      ]);

      autoTable(doc, {
        startY: 26,
        head: [head],
        body,
        styles: { fontSize: 8, overflow: "linebreak" },
        headStyles: { fillColor: [5, 150, 105], textColor: [255, 255, 255] },
      });

      doc.save(`${form?.slug || "form"}_submissions.pdf`);
    } catch {
      Swal.fire("Error", "Failed to export PDF.", "error");
    } finally {
      setExportingPDF(false);
    }
  };

  const emailField = fields.find(
    (f) => f.type === "email" || /email/i.test(f.key) || /email/i.test(f.label),
  );
  const nameField = fields.find(
    (f) => /name/i.test(f.key) || /name/i.test(f.label),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/dashboard/forms"
            className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 no-underline hover:underline dark:text-emerald-400"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Form Builder</span>
          </Link>
          <h2 className="text-2xl font-bold text-slate-800 dark:text-white">
            {form?.title || "Form Submissions"} ({total})
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-xl border border-slate-200 bg-card p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-300"
            title="Refresh"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            disabled={exportingPDF}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-card px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-200"
          >
            <FileDown className="h-4 w-4 text-emerald-600" />
            <span>{exportingPDF ? "Exporting..." : "Export PDF"}</span>
          </button>

          {emailField && (
            <button
              type="button"
              onClick={() => setIsEmailModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Mail className="h-4 w-4" />
              <span>Send Email</span>
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          {requirePayment && (
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="verified">Verified</option>
              <option value="rejected">Rejected</option>
            </select>
          )}

          <button
            type="button"
            onClick={() => {
              setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
              setPage(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-emerald-600" />
            <span>{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search submissions..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-card dark:border-slate-800 dark:!bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th className="px-4 py-3">#</th>
                {fields.map((f) => (
                  <th key={f.key} className="whitespace-nowrap px-4 py-3">
                    {f.label}
                  </th>
                ))}
                {requirePayment && (
                  <>
                    <th className="px-4 py-3">Payment &amp; TrxID</th>
                    <th className="px-4 py-3">Status</th>
                  </>
                )}
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td
                    colSpan={fields.length + (requirePayment ? 5 : 3)}
                    className="py-10 text-center text-slate-400"
                  >
                    Loading submissions...
                  </td>
                </tr>
              ) : submissions.length === 0 ? (
                <tr>
                  <td
                    colSpan={fields.length + (requirePayment ? 5 : 3)}
                    className="py-10 text-center text-slate-400"
                  >
                    No submissions found.
                  </td>
                </tr>
              ) : (
                submissions.map((sub, idx) => {
                  const dateInfo = formatDonorDate(sub);
                  return (
                    <tr
                      key={sub._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 text-slate-400">
                        {(page - 1) * limit + idx + 1}
                      </td>
                      {fields.map((f) => {
                        const rawVal = sub.responses?.[f.key];
                        return (
                          <td
                            key={f.key}
                            className="max-w-[220px] truncate px-4 py-3 text-slate-700 dark:text-slate-200"
                            title={formatCellValue(rawVal)}
                          >
                            {f.type === "image" && rawVal ? (
                              <a
                                href={String(rawVal)}
                                target="_blank"
                                rel="noreferrer"
                                className="font-semibold text-emerald-600 underline"
                              >
                                View Photo
                              </a>
                            ) : (
                              formatCellValue(rawVal)
                            )}
                          </td>
                        );
                      })}
                      {requirePayment && (
                        <>
                          <td className="px-4 py-3">
                            <div className="font-bold text-slate-800 dark:text-slate-100">
                              {sub.paymentMethod} ({sub.amount}৳)
                            </div>
                            <div className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                              {sub.transactionId}
                            </div>
                            <div className="text-[11px] text-slate-400">
                              {sub.senderMobileNumber}
                            </div>
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                                STATUS_BADGES[sub.paymentStatus] ||
                                STATUS_BADGES.pending
                              }`}
                            >
                              {sub.paymentStatus}
                            </span>
                          </td>
                        </>
                      )}
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-500">
                        {dateInfo.full}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {requirePayment && sub.paymentStatus !== "verified" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(sub, "verified")}
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                              title="Verify"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          {requirePayment && sub.paymentStatus !== "rejected" && (
                            <button
                              type="button"
                              onClick={() => handleStatusChange(sub, "rejected")}
                              className="rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300"
                              title="Reject"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDelete(sub)}
                            className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400"
                            title="Delete"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />

      {emailField && (
        <EventEmailModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          endpoint={`${API_ENDPOINTS.FORMS}/${id}/send-email`}
          recipientsEndpoint={`${API_ENDPOINTS.FORMS}/${id}/submissions`}
          defaultSortOrder={sortOrder}
          mapRecipient={(sub) => ({
            id: String(sub._id),
            name:
              (nameField && sub.responses?.[nameField.key]) ||
              sub.responses?.[emailField.key] ||
              "Participant",
            email: String(sub.responses?.[emailField.key] || "").trim(),
            meta: sub.paymentStatus || "",
            createdAt: sub.createdAt || "",
          })}
          eventTitle={form?.title || "Dynamic Form"}
          filters={{
            status: statusFilter,
            search: debouncedSearch,
          }}
          filterSummary={[
            statusFilter !== "all" ? `Status: ${statusFilter}` : null,
            debouncedSearch.trim() ? `Search: "${debouncedSearch.trim()}"` : null,
          ].filter(Boolean)}
          recipientCount={total}
          templates={[
            {
              id: "confirmation",
              label: "Confirmation Update",
              subject: `${form?.title || "Event"} — Confirmation`,
              message: `Hi ${nameField ? `{{${nameField.key}}}` : "there"},\n\nThank you for registering for ${form?.title || "our event"}.\n\nBest regards,\nRSWA Team`,
            },
          ]}
          placeholders={[
            ...fields.map((f) => ({ key: f.key, label: f.label })),
            { key: "formTitle", label: "Form Title" },
          ]}
          sampleData={
            submissions[0]?.responses
              ? { ...submissions[0].responses, formTitle: form?.title || "" }
              : { formTitle: form?.title || "Event" }
          }
        />
      )}
    </div>
  );
};

export default FormSubmissions;
