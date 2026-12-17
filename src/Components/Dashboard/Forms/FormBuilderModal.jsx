import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import {
  ArrowDown,
  ArrowUp,
  Copy,
  Loader2,
  Plus,
  Rocket,
  Save,
  Trash2,
  X,
} from "lucide-react";

const FIELD_TYPES = [
  { value: "text", label: "Short Text" },
  { value: "textarea", label: "Paragraph" },
  { value: "phone", label: "Phone Number" },
  { value: "email", label: "Email" },
  { value: "number", label: "Number" },
  { value: "date", label: "Date" },
  { value: "select", label: "Dropdown" },
  { value: "radio", label: "Multiple Choice (Radio)" },
  { value: "checkbox", label: "Checkboxes (Multi-Select)" },
  { value: "image", label: "Photo / Image Upload" },
];

const toSlugPreview = (title = "") =>
  String(title)
    .trim()
    .toLowerCase()
    .replace(/[\s_]+/g, "-")
    .replace(/[^\p{L}\p{M}\p{N}-]+/gu, "")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "") || "form-title";

const makeFieldKey = (idx) => `field_${Date.now().toString(36)}_${idx}`;

const createEmptyField = (idx = 0) => ({
  key: makeFieldKey(idx),
  label: "",
  type: "text",
  placeholder: "",
  hint: "",
  required: false,
  options: ["Option 1", "Option 2"],
});

const DEFAULT_SETTINGS = {
  requirePayment: false,
  fee: 0,
  paymentNumbers: {
    bKash: "",
    Nagad: "",
    Rocket: "",
  },
  enableBloodBankLookup: false,
  preventDuplicatePhone: false,
  slotLimit: 0,
};

const FormBuilderModal = ({ isOpen, editingForm, onClose, onSave, saving }) => {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fields, setFields] = useState([createEmptyField(0)]);
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);

  useEffect(() => {
    if (!isOpen) return;
    if (editingForm) {
      setTitle(editingForm.title || "");
      setDescription(editingForm.description || "");
      setFields(
        Array.isArray(editingForm.fields) && editingForm.fields.length > 0
          ? editingForm.fields.map((f, i) => ({
              key: f.key || makeFieldKey(i),
              label: f.label || "",
              type: f.type || "text",
              placeholder: f.placeholder || "",
              hint: f.hint || "",
              required: Boolean(f.required),
              options:
                Array.isArray(f.options) && f.options.length > 0
                  ? f.options
                  : ["Option 1", "Option 2"],
            }))
          : [createEmptyField(0)],
      );
      setSettings({
        requirePayment: Boolean(editingForm.settings?.requirePayment),
        fee: editingForm.settings?.fee ?? 0,
        paymentNumbers: {
          bKash: editingForm.settings?.paymentNumbers?.bKash || "",
          Nagad: editingForm.settings?.paymentNumbers?.Nagad || "",
          Rocket: editingForm.settings?.paymentNumbers?.Rocket || "",
        },
        enableBloodBankLookup: Boolean(
          editingForm.settings?.enableBloodBankLookup,
        ),
        preventDuplicatePhone: Boolean(
          editingForm.settings?.preventDuplicatePhone,
        ),
        slotLimit: editingForm.settings?.slotLimit ?? 0,
      });
    } else {
      setTitle("");
      setDescription("");
      setFields([
        {
          key: "name",
          label: "Full Name",
          type: "text",
          placeholder: "Your full name",
          hint: "",
          required: true,
          options: [],
        },
        {
          key: "mobileNumber",
          label: "Mobile Number",
          type: "phone",
          placeholder: "017XXXXXXXX",
          hint: "",
          required: true,
          options: [],
        },
        {
          key: "email",
          label: "Email",
          type: "email",
          placeholder: "you@example.com",
          hint: "",
          required: true,
          options: [],
        },
      ]);
      setSettings(DEFAULT_SETTINGS);
    }
  }, [isOpen, editingForm]);

  if (!isOpen) return null;

  const moveField = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    setFields((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const duplicateField = (idx) => {
    setFields((prev) => {
      const src = prev[idx];
      const copy = {
        ...src,
        key: makeFieldKey(prev.length + 1),
        label: src.label ? `${src.label} (Copy)` : "",
        options: Array.isArray(src.options) ? [...src.options] : [],
      };
      const next = [...prev];
      next.splice(idx + 1, 0, copy);
      return next;
    });
  };

  const updateField = (idx, patch) => {
    setFields((prev) =>
      prev.map((f, i) => (i === idx ? { ...f, ...patch } : f)),
    );
  };

  const submitWithStatus = (targetStatus) => {
    if (!title.trim()) {
      Swal.fire("Title Required", "Please enter a form title.", "warning");
      return;
    }
    const cleanFields = fields
      .map((f) => ({
        key: f.key,
        label: f.label.trim(),
        type: f.type,
        placeholder: f.placeholder?.trim() || "",
        hint: f.hint?.trim() || "",
        required: Boolean(f.required),
        options: ["select", "radio", "checkbox"].includes(f.type)
          ? (f.options || []).map((o) => o.trim()).filter(Boolean)
          : [],
      }))
      .filter((f) => f.label);

    if (cleanFields.length === 0) {
      Swal.fire(
        "Fields Required",
        "Please add at least one question with a label.",
        "warning",
      );
      return;
    }

    onSave({
      title: title.trim(),
      description: description.trim(),
      status: targetStatus,
      fields: cleanFields,
      settings: {
        ...settings,
        fee: Number(settings.fee) || 0,
        slotLimit: Number(settings.slotLimit) || 0,
      },
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div
        onClick={() => !saving && onClose()}
        className="backdrop-blur-xs fixed inset-0 bg-slate-950/70"
      />

      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
              {editingForm ? "Edit Dynamic Form" : "Create Dynamic Form"}
            </h3>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              Public URL on publish:{" "}
              <span className="font-mono font-semibold text-emerald-700 dark:text-emerald-400">
                /forms/{toSlugPreview(title)}
              </span>
            </p>
          </div>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 space-y-5 overflow-y-auto p-5 text-xs">
          {/* Form Title & Description */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Form Title <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Winter Relief Volunteer Registration 2026"
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Description / Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Instructions or event details shown at the top of the form..."
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
              />
            </div>
          </div>

          {/* Fields Builder */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                Questions ({fields.length})
              </h4>
              <button
                type="button"
                onClick={() =>
                  setFields((prev) => [...prev, createEmptyField(prev.length)])
                }
                className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3 py-1.5 font-semibold text-white hover:bg-emerald-700"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Question</span>
              </button>
            </div>

            {fields.map((field, idx) => {
              const hasOptions = ["select", "radio", "checkbox"].includes(
                field.type,
              );
              return (
                <div
                  key={field.key}
                  className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:!bg-slate-900/80"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2 dark:border-slate-800">
                    <span className="font-mono text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                      Q{idx + 1} • {`{{${field.key}}}`}
                    </span>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveField(idx, -1)}
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        title="Move Up"
                      >
                        <ArrowUp className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === fields.length - 1}
                        onClick={() => moveField(idx, 1)}
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 disabled:opacity-30 dark:hover:bg-slate-800"
                        title="Move Down"
                      >
                        <ArrowDown className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => duplicateField(idx)}
                        className="rounded-lg p-1 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800"
                        title="Duplicate"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      {fields.length > 1 && (
                        <button
                          type="button"
                          onClick={() =>
                            setFields((prev) =>
                              prev.filter((_, i) => i !== idx),
                            )
                          }
                          className="rounded-lg p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                          title="Delete Question"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
                    <div className="sm:col-span-7">
                      <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                        Question Label
                      </label>
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) =>
                          updateField(idx, { label: e.target.value })
                        }
                        placeholder="e.g. T-Shirt Size"
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      />
                    </div>

                    <div className="sm:col-span-5">
                      <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                        Field Type
                      </label>
                      <select
                        value={field.type}
                        onChange={(e) =>
                          updateField(idx, { type: e.target.value })
                        }
                        className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                      >
                        {FIELD_TYPES.map((ft) => (
                          <option key={ft.value} value={ft.value}>
                            {ft.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    <input
                      type="text"
                      value={field.placeholder}
                      onChange={(e) =>
                        updateField(idx, { placeholder: e.target.value })
                      }
                      placeholder="Placeholder (optional)"
                      className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                    <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) =>
                          updateField(idx, { required: e.target.checked })
                        }
                        className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                      />
                      <span>Required Field</span>
                    </label>
                  </div>

                  {hasOptions && (
                    <div className="space-y-2 rounded-xl bg-slate-50 p-3 dark:bg-slate-800/60">
                      <div className="flex items-center justify-between">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Options
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateField(idx, {
                              options: [
                                ...(field.options || []),
                                `Option ${(field.options?.length || 0) + 1}`,
                              ],
                            })
                          }
                          className="text-[11px] font-bold text-emerald-700 hover:underline dark:text-emerald-400"
                        >
                          + Add Option
                        </button>
                      </div>
                      <div className="space-y-1.5">
                        {(field.options || []).map((opt, optIdx) => (
                          <div key={optIdx} className="flex items-center gap-2">
                            <input
                              type="text"
                              value={opt}
                              onChange={(e) => {
                                const next = [...(field.options || [])];
                                next[optIdx] = e.target.value;
                                updateField(idx, { options: next });
                              }}
                              className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                            />
                            {(field.options?.length || 0) > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  updateField(idx, {
                                    options: field.options.filter(
                                      (_, i) => i !== optIdx,
                                    ),
                                  })
                                }
                                className="rounded p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* RSWA Form Settings */}
          <div className="space-y-3 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <h4 className="text-sm font-bold text-slate-900 dark:text-white">
              Form Settings
            </h4>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.enableBloodBankLookup}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      enableBloodBankLookup: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                <span>Enable Blood Bank Phone Auto-Fill</span>
              </label>

              <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.preventDuplicatePhone}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      preventDuplicatePhone: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                <span>Prevent Duplicate Phone</span>
              </label>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                  Max Slot Limit (0 = Unlimited)
                </label>
                <input
                  type="number"
                  min="0"
                  value={settings.slotLimit}
                  onChange={(e) =>
                    setSettings((p) => ({ ...p, slotLimit: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
              </div>

              <label className="mt-5 flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 font-semibold text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <input
                  type="checkbox"
                  checked={settings.requirePayment}
                  onChange={(e) =>
                    setSettings((p) => ({
                      ...p,
                      requirePayment: e.target.checked,
                    }))
                  }
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                />
                <span>Require Payment (bKash / Nagad)</span>
              </label>
            </div>

            {settings.requirePayment && (
              <div className="grid grid-cols-1 gap-2.5 pt-1 sm:grid-cols-4">
                <div>
                  <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                    Fee (৳)
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={settings.fee}
                    onChange={(e) =>
                      setSettings((p) => ({ ...p, fee: e.target.value }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                    bKash Number
                  </label>
                  <input
                    type="text"
                    value={settings.paymentNumbers.bKash}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        paymentNumbers: {
                          ...p.paymentNumbers,
                          bKash: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                    Nagad Number
                  </label>
                  <input
                    type="text"
                    value={settings.paymentNumbers.Nagad}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        paymentNumbers: {
                          ...p.paymentNumbers,
                          Nagad: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-300">
                    Rocket Number
                  </label>
                  <input
                    type="text"
                    value={settings.paymentNumbers.Rocket}
                    onChange={(e) =>
                      setSettings((p) => ({
                        ...p,
                        paymentNumbers: {
                          ...p.paymentNumbers,
                          Rocket: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 px-5 py-3.5 dark:border-slate-800">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submitWithStatus("draft")}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-100 px-4 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-200 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={saving}
            onClick={() => submitWithStatus("published")}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
          >
            {saving ? (
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
            ) : (
              <Rocket className="h-3.5 w-3.5" />
            )}
            <span>{saving ? "Publishing..." : "Publish Form"}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FormBuilderModal;
