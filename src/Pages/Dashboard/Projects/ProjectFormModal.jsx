import { useEffect, useState } from "react";
import { X, Upload, Loader2, Link2 } from "lucide-react";
import { uploadToImgBB } from "../../../utils/uploadImage";
import DatePicker from "../../../Components/shared/DatePicker";

const CATEGORIES = ["Education", "Health", "Environment", "Relief", "Cultural"];
const STATUSES = ["Active", "Upcoming", "Completed"];

const ProjectFormModal = ({
  isOpen,
  editingProject,
  formData,
  setFormData,
  isSubmitting,
  onSubmit,
  onClose,
}) => {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState(null);

  useEffect(() => {
    setUploadError(null);
    setIsUploading(false);
  }, [isOpen]);

  if (!isOpen) return null;

  const handleFileUpload = async (e) => {
    const inputEl = e.target;
    const file = inputEl.files?.[0];
    if (!file) return;

    const isImage =
      file.type.startsWith("image/") || /\.hei[cf]$/i.test(file.name || "");
    if (!isImage) {
      setUploadError("Please select a valid image file (JPG, PNG, WebP, HEIC).");
      inputEl.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setUploadError("Image size must be less than 10MB.");
      inputEl.value = "";
      return;
    }

    setIsUploading(true);
    setUploadError(null);

    try {
      const imageUrl = await uploadToImgBB(file);
      setFormData((prev) => ({ ...prev, thumbnail: imageUrl }));
    } catch (err) {
      console.error("Upload error:", err);
      setUploadError(err.message || "Failed to upload image to ImgBB");
    } finally {
      setIsUploading(false);
      inputEl.value = "";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="backdrop-blur-xs fixed inset-0 bg-slate-900/60"
      />

      <div className="relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-3xl border border-slate-200 bg-card p-6 shadow-2xl dark:border-slate-800 dark:!bg-slate-900 sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 dark:border-slate-800">
          <h3 className="text-lg font-bold text-slate-800 dark:text-white">
            {editingProject ? "Edit Project" : "Create New Project"}
          </h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="mt-4 space-y-4 text-xs">
          {/* Thumbnail Upload & URL Input */}
          <div className="space-y-2">
            <label className="block font-semibold text-slate-700 dark:text-slate-300">
              Thumbnail Image *
            </label>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              {/* Thumbnail Preview */}
              {formData.thumbnail && (
                <div className="relative aspect-video w-48 shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800">
                  <img
                    key={formData.thumbnail}
                    src={formData.thumbnail}
                    alt="Thumbnail Preview"
                    className="h-full w-full object-cover"
                    onLoad={(e) => {
                      e.target.style.display = "";
                    }}
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.style.display = "none";
                    }}
                  />
                </div>
              )}

              {/* File Upload Button */}
              <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-emerald-500 bg-emerald-50/50 px-4 py-2.5 font-semibold text-emerald-700 transition-all hover:bg-emerald-100 dark:border-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-300 dark:hover:bg-emerald-950/70">
                {isUploading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Uploading to ImgBB...</span>
                  </>
                ) : (
                  <>
                    <Upload className="h-4 w-4" />
                    <span>Upload Local File</span>
                  </>
                )}
                <input
                  type="file"
                  accept="image/*,.heic,.heif"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>

            {uploadError && (
              <p className="text-[11px] font-semibold text-red-500">
                {uploadError}
              </p>
            )}

            <input
              type="url"
              required
              placeholder="https://i.ibb.co/..."
              value={formData.thumbnail}
              onChange={(e) =>
                setFormData({ ...formData, thumbnail: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Project Title *
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Annual Winter Blanket Distribution 2026"
              value={formData.title}
              onChange={(e) =>
                setFormData({ ...formData, title: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) =>
                  setFormData({ ...formData, category: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Status *
              </label>
              <select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Short Summary *
            </label>
            <textarea
              rows="2"
              required
              placeholder="A brief overview displayed on cards..."
              value={formData.summary}
              onChange={(e) =>
                setFormData({ ...formData, summary: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Full Description
            </label>
            <textarea
              rows="4"
              placeholder="Detailed description of the initiative..."
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          <div>
            <label className="mb-1 flex items-center gap-1.5 font-semibold text-slate-700 dark:text-slate-300">
              <Link2 className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
              <span>Form Link (Optional)</span>
            </label>
            <input
              type="text"
              placeholder="https://forms.gle/... or /marathon"
              value={formData.formLink || ""}
              onChange={(e) =>
                setFormData({ ...formData, formLink: e.target.value })
              }
              className="w-full rounded-xl border border-slate-200 p-2.5 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-100"
            />
          </div>

          {/* Impact Metrics */}
          <div className="rounded-2xl border border-slate-100 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/40">
            <p className="mb-3 font-bold text-slate-800 dark:text-slate-200">
              Impact Metrics
            </p>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              <div>
                <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-400">
                  Beneficiaries
                </label>
                <input
                  type="text"
                  placeholder="e.g. 500+ Families"
                  value={formData.beneficiaries}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      beneficiaries: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 p-2 text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-400">
                  Volunteers
                </label>
                <input
                  type="number"
                  placeholder="35"
                  value={formData.volunteersCount}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      volunteersCount: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-slate-200 p-2 text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="mb-1 block font-semibold text-slate-600 dark:text-slate-400">
                  Location
                </label>
                <input
                  type="text"
                  placeholder="Rowmari Sadar"
                  value={formData.location}
                  onChange={(e) =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  className="w-full rounded-xl border border-slate-200 p-2 text-slate-800 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <DatePicker
              id="project-start-date"
              label="Start Date"
              value={formData.startDate}
              onChange={(val) =>
                setFormData({ ...formData, startDate: val })
              }
              placeholder="Select start date"
            />
            <DatePicker
              id="project-end-date"
              label="End Date"
              value={formData.endDate}
              onChange={(val) =>
                setFormData({ ...formData, endDate: val })
              }
              placeholder="Select end date"
            />
          </div>

          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-5 py-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isUploading}
              className="rounded-xl bg-emerald-600 px-6 py-2.5 font-semibold text-white hover:bg-emerald-700 disabled:opacity-50"
            >
              {isSubmitting
                ? "Saving..."
                : editingProject
                  ? "Update Project"
                  : "Create Project"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProjectFormModal;
