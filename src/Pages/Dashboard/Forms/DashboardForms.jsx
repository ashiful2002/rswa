import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  Check,
  ClipboardList,
  Copy,
  ExternalLink,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Rocket,
  Trash2,
  Unlock,
  Users,
} from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import FormBuilderModal from "../../../Components/Dashboard/Forms/FormBuilderModal";

const DashboardForms = () => {
  const axiosSecure = useAxiosSecure();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingForm, setEditingForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState("");

  const {
    data: forms = [],
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["dashboardDynamicForms"],
    queryFn: async () => {
      const res = await axiosSecure.get(API_ENDPOINTS.FORMS);
      return res?.data?.data || [];
    },
  });

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingForm?._id) {
        await axiosSecure.patch(
          `${API_ENDPOINTS.FORMS}/${editingForm._id}`,
          payload,
        );
        Swal.fire(
          "Updated!",
          payload.status === "published"
            ? "Form published with title slug."
            : "Form saved as draft.",
          "success",
        );
      } else {
        await axiosSecure.post(API_ENDPOINTS.FORMS, payload);
        Swal.fire(
          "Created!",
          payload.status === "published"
            ? "Form published with title slug."
            : "Form saved as draft.",
          "success",
        );
      }
      setIsModalOpen(false);
      setEditingForm(null);
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to save form.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleOpen = async (form) => {
    try {
      await axiosSecure.patch(`${API_ENDPOINTS.FORMS}/${form._id}`, {
        isOpen: !form.isOpen,
      });
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update form status.",
        "error",
      );
    }
  };

  const handlePublish = async (form) => {
    try {
      await axiosSecure.patch(`${API_ENDPOINTS.FORMS}/${form._id}`, {
        status: "published",
        isOpen: true,
      });
      Swal.fire("Published!", `Form is live at /forms/${form.slug}`, "success");
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to publish form.",
        "error",
      );
    }
  };

  const handleDelete = async (form) => {
    const confirm = await Swal.fire({
      title: "Delete Form?",
      text: `Delete "${form.title}" and all its submissions?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      await axiosSecure.delete(`${API_ENDPOINTS.FORMS}/${form._id}`);
      Swal.fire("Deleted!", "Form and submissions removed.", "success");
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to delete form.",
        "error",
      );
    }
  };

  const handleCopyLink = async (form) => {
    const url = `${window.location.origin}/forms/${form.slug}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(form._id);
      setTimeout(() => setCopiedId(""), 2000);
    } catch {
      Swal.fire("Form Link", url, "info");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-white">
            <ClipboardList className="h-6 w-6 text-emerald-600" />
            <span>Dynamic Form Builder ({forms.length})</span>
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Build custom registration forms, publish with title-based URLs, and
            manage submissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => refetch()}
            className="rounded-xl border border-slate-200 bg-card p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-300 dark:hover:!bg-slate-800"
            title="Refresh"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingForm(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>Create Form</span>
          </button>
        </div>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="h-48 animate-pulse rounded-2xl border border-slate-200/80 bg-card dark:border-slate-800 dark:!bg-slate-900"
            />
          ))}
        </div>
      ) : forms.length === 0 ? (
        <div className="rounded-2xl border border-slate-200/80 bg-card p-10 text-center dark:border-slate-800 dark:!bg-slate-900">
          <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            No dynamic forms created yet.
          </p>
          <button
            type="button"
            onClick={() => {
              setEditingForm(null);
              setIsModalOpen(true);
            }}
            className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>Create Your First Form</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {forms.map((form) => (
            <div
              key={form._id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-card p-5 shadow-xs dark:border-slate-800 dark:!bg-slate-900"
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase ${
                      form.status === "published"
                        ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                        : "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300"
                    }`}
                  >
                    {form.status}
                  </span>

                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      form.isOpen
                        ? "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        : "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                    }`}
                  >
                    {form.isOpen ? "Accepting Responses" : "Closed"}
                  </span>
                </div>

                <h3 className="mt-3 text-base font-bold text-slate-900 dark:text-white">
                  {form.title}
                </h3>
                <p className="mt-1 truncate font-mono text-[11px] text-emerald-700 dark:text-emerald-400">
                  /forms/{form.slug}
                </p>

                <div className="mt-3 flex flex-wrap gap-3 text-xs text-slate-500 dark:text-slate-400">
                  <span>{form.fields?.length || 0} Questions</span>
                  <span>•</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {form.submissionCount ?? 0} Submissions
                  </span>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-1.5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <Link
                  to={`/dashboard/forms/${form._id}/submissions`}
                  className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white no-underline hover:bg-emerald-700"
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>Submissions</span>
                </Link>

                {form.status === "draft" ? (
                  <button
                    type="button"
                    onClick={() => handlePublish(form)}
                    className="rounded-xl bg-amber-50 p-2 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/50 dark:text-amber-300"
                    title="Publish Form"
                  >
                    <Rocket className="h-4 w-4" />
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => handleCopyLink(form)}
                      className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                      title="Copy Public Link"
                    >
                      {copiedId === form._id ? (
                        <Check className="h-4 w-4 text-emerald-600" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>

                    <Link
                      to={`/forms/${form.slug}`}
                      className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                      title="Open Public Form"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </Link>

                    <button
                      type="button"
                      onClick={() => handleToggleOpen(form)}
                      className={`rounded-xl border p-2 ${
                        form.isOpen
                          ? "border-rose-200 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-rose-400"
                          : "border-emerald-200 text-emerald-600 hover:bg-emerald-50 dark:border-emerald-800/60 dark:text-emerald-400"
                      }`}
                      title={form.isOpen ? "Close Form" : "Open Form"}
                    >
                      {form.isOpen ? (
                        <Lock className="h-4 w-4" />
                      ) : (
                        <Unlock className="h-4 w-4" />
                      )}
                    </button>
                  </>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setEditingForm(form);
                    setIsModalOpen(true);
                  }}
                  className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
                  title="Edit Form"
                >
                  <Pencil className="h-4 w-4" />
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(form)}
                  className="rounded-xl border border-rose-200 p-2 text-rose-600 hover:bg-rose-50 dark:border-rose-800/60 dark:text-rose-400"
                  title="Delete Form"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <FormBuilderModal
        isOpen={isModalOpen}
        editingForm={editingForm}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
};

export default DashboardForms;
