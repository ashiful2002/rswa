import { useEffect, useState } from "react";
import Swal from "sweetalert2";
import { ImagePlus, Loader2, Plus, Save, Star, Trash2, X } from "lucide-react";
import { uploadToImgBB } from "../../../utils/uploadImage";
import { PERSONALITY_CATEGORIES } from "../../../Pages/Home/NotablePersonalities";

const EMPTY_FORM = {
  name: "",
  title: "",
  category: PERSONALITY_CATEGORIES[0],
  lifespan: "",
  birthplace: "রৌমারী, কুড়িগ্রাম",
  image: "",
  summary: "",
  fullBio: [""],
  contributions: [{ label: "", detail: "" }],
  books: [],
  source: "",
  isFeatured: false,
  displayOrder: 0,
};

const NotablePersonalityModal = ({
  isOpen,
  editingItem,
  categories = PERSONALITY_CATEGORIES,
  onClose,
  onSave,
  saving,
}) => {
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isNewCategory, setIsNewCategory] = useState(false);

  const availableCategories = Array.from(
    new Set([...PERSONALITY_CATEGORIES, ...(categories || [])]),
  );

  useEffect(() => {
    if (!isOpen) return;
    setIsNewCategory(false);
    if (editingItem) {
      setForm({
        name: editingItem.name || "",
        title: editingItem.title || "",
        category: editingItem.category || PERSONALITY_CATEGORIES[0],
        lifespan: editingItem.lifespan || "",
        birthplace: editingItem.birthplace || "",
        image: editingItem.image || "",
        summary: editingItem.summary || "",
        fullBio:
          Array.isArray(editingItem.fullBio) && editingItem.fullBio.length > 0
            ? editingItem.fullBio
            : [""],
        contributions:
          Array.isArray(editingItem.contributions) &&
          editingItem.contributions.length > 0
            ? editingItem.contributions.map((c) => ({
                label: c.label || "",
                detail: c.detail || "",
              }))
            : [{ label: "", detail: "" }],
        books: Array.isArray(editingItem.books) ? editingItem.books : [],
        source: editingItem.source || "",
        isFeatured: Boolean(editingItem.isFeatured),
        displayOrder: editingItem.displayOrder ?? 0,
      });
    } else {
      setForm(EMPTY_FORM);
    }
  }, [isOpen, editingItem]);

  if (!isOpen) return null;

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingImage(true);
    try {
      const url = await uploadToImgBB(file);
      if (url) {
        setForm((prev) => ({ ...prev, image: url }));
      }
    } catch (err) {
      Swal.fire(
        "Upload Failed",
        err?.message || "Could not upload image.",
        "error",
      );
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.title.trim() || !form.summary.trim()) {
      Swal.fire(
        "Missing Fields",
        "Name, title, and summary are required.",
        "warning",
      );
      return;
    }

    const cleanedPayload = {
      name: form.name.trim(),
      title: form.title.trim(),
      category: form.category.trim() || PERSONALITY_CATEGORIES[0],
      lifespan: form.lifespan.trim(),
      birthplace: form.birthplace.trim(),
      image: form.image.trim(),
      summary: form.summary.trim(),
      fullBio: form.fullBio.map((p) => p.trim()).filter(Boolean),
      contributions: form.contributions
        .map((c) => ({ label: c.label.trim(), detail: c.detail.trim() }))
        .filter((c) => c.label && c.detail),
      books: form.books.map((b) => b.trim()).filter(Boolean),
      source: form.source.trim(),
      isFeatured: Boolean(form.isFeatured),
      displayOrder: Number(form.displayOrder) || 0,
    };

    onSave(cleanedPayload);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4">
      <div
        onClick={() => !saving && onClose()}
        className="backdrop-blur-xs fixed inset-0 bg-slate-950/70"
      />

      <div className="relative flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
          <h3 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
            {editingItem
              ? "Edit Notable Personality"
              : "Add Notable Personality"}
          </h3>
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form Body */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 space-y-4 overflow-y-auto p-5 text-xs"
        >
          {/* Image Upload */}
          <div>
            <label className="mb-1.5 block font-semibold text-slate-700 dark:text-slate-300">
              Portrait Photo
            </label>
            <div className="flex flex-wrap items-center gap-3">
              {form.image && (
                <img
                  src={form.image}
                  alt="Preview"
                  className="h-16 w-16 rounded-xl object-cover object-top ring-1 ring-slate-200 dark:ring-slate-700"
                />
              )}
              <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                {uploadingImage ? (
                  <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
                ) : (
                  <ImagePlus className="h-4 w-4 text-emerald-600" />
                )}
                <span>
                  {uploadingImage ? "Uploading..." : "Upload Photo"}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </label>
              {form.image && (
                <button
                  type="button"
                  onClick={() => setForm((p) => ({ ...p, image: "" }))}
                  className="rounded-xl px-2.5 py-1.5 font-semibold text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/40"
                >
                  Remove
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({ ...p, name: e.target.value }))
                }
                placeholder="e.g. রোস্তম আলী দেওয়ান"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <div className="mb-1 flex items-center justify-between gap-2">
                <label className="block font-semibold text-slate-700 dark:text-slate-300">
                  Category
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setIsNewCategory((prev) => {
                      const next = !prev;
                      setForm((p) => ({
                        ...p,
                        category: next ? "" : availableCategories[0] || "",
                      }));
                      return next;
                    });
                  }}
                  className="text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
                >
                  {isNewCategory ? "Choose Existing" : "+ Create Category"}
                </button>
              </div>
              {isNewCategory ? (
                <input
                  type="text"
                  required
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                  placeholder="Type new category name..."
                  className="w-full rounded-xl border border-emerald-500/70 px-3 py-2 text-slate-800 outline-none focus:border-emerald-600 dark:border-emerald-500/60 dark:bg-slate-800 dark:text-white"
                />
              ) : (
                <select
                  value={form.category}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, category: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Title / Designation <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.title}
              onChange={(e) =>
                setForm((p) => ({ ...p, title: e.target.value }))
              }
              placeholder="e.g. ভাষা সৈনিক, বীর মুক্তিযোদ্ধা, শিক্ষক ও খেলোয়াড়"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Lifespan / Active Period
              </label>
              <input
                type="text"
                value={form.lifespan}
                onChange={(e) =>
                  setForm((p) => ({ ...p, lifespan: e.target.value }))
                }
                placeholder="e.g. ৬ নভেম্বর ১৯৩৭ – ২৫ জুন ২০১১"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Birthplace / Origin
              </label>
              <input
                type="text"
                value={form.birthplace}
                onChange={(e) =>
                  setForm((p) => ({ ...p, birthplace: e.target.value }))
                }
                placeholder="e.g. পাখীউড়া, রৌমারী, কুড়িগ্রাম"
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
              Short Summary <span className="text-rose-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={form.summary}
              onChange={(e) =>
                setForm((p) => ({ ...p, summary: e.target.value }))
              }
              placeholder="Brief overview shown on cards and top of article..."
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          {/* Full Biography Paragraphs */}
          <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Full Biography Paragraphs
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, fullBio: [...p.fullBio, ""] }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Paragraph</span>
              </button>
            </div>
            {form.fullBio.map((para, idx) => (
              <div key={idx} className="flex items-start gap-2">
                <textarea
                  rows={2}
                  value={para}
                  onChange={(e) => {
                    const next = [...form.fullBio];
                    next[idx] = e.target.value;
                    setForm((p) => ({ ...p, fullBio: next }));
                  }}
                  placeholder={`Paragraph ${idx + 1}`}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                {form.fullBio.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((p) => ({
                        ...p,
                        fullBio: p.fullBio.filter((_, i) => i !== idx),
                      }))
                    }
                    className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>

          {/* Contributions */}
          <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Key Contributions (মূল তথ্য ও অবদান)
              </span>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    contributions: [
                      ...p.contributions,
                      { label: "", detail: "" },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Item</span>
              </button>
            </div>
            {form.contributions.map((item, idx) => (
              <div key={idx} className="grid grid-cols-1 gap-2 sm:grid-cols-12">
                <input
                  type="text"
                  value={item.label}
                  onChange={(e) => {
                    const next = [...form.contributions];
                    next[idx] = { ...next[idx], label: e.target.value };
                    setForm((p) => ({ ...p, contributions: next }));
                  }}
                  placeholder="Label (e.g. শিক্ষা ও মেধা)"
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white sm:col-span-4"
                />
                <div className="flex items-center gap-2 sm:col-span-8">
                  <input
                    type="text"
                    value={item.detail}
                    onChange={(e) => {
                      const next = [...form.contributions];
                      next[idx] = { ...next[idx], detail: e.target.value };
                      setForm((p) => ({ ...p, contributions: next }));
                    }}
                    placeholder="Details..."
                    className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  {form.contributions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        setForm((p) => ({
                          ...p,
                          contributions: p.contributions.filter(
                            (_, i) => i !== idx,
                          ),
                        }))
                      }
                      className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Books */}
          <div className="space-y-2 rounded-2xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center justify-between">
              <span className="font-bold text-slate-800 dark:text-slate-200">
                Books / Publications (Optional)
              </span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, books: [...p.books, ""] }))}
                className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 font-semibold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>Add Book</span>
              </button>
            </div>
            {form.books.map((book, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={book}
                  onChange={(e) => {
                    const next = [...form.books];
                    next[idx] = e.target.value;
                    setForm((p) => ({ ...p, books: next }));
                  }}
                  placeholder={`Book ${idx + 1}`}
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={() =>
                    setForm((p) => ({
                      ...p,
                      books: p.books.filter((_, i) => i !== idx),
                    }))
                  }
                  className="rounded-lg p-2 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>

          <div
            className={`grid grid-cols-1 gap-3 ${
              editingItem ? "sm:grid-cols-2" : ""
            }`}
          >
            <div>
              <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                Source Credit (Optional)
              </label>
              <input
                type="text"
                value={form.source}
                onChange={(e) =>
                  setForm((p) => ({ ...p, source: e.target.value }))
                }
                placeholder="e.g. সূত্র: ..."
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            {editingItem && (
              <div>
                <label className="mb-1 block font-semibold text-slate-700 dark:text-slate-300">
                  Display Order (0 = default)
                </label>
                <input
                  type="number"
                  value={form.displayOrder}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, displayOrder: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            )}
          </div>

          {/* Featured on Home Toggle (only shown when editing) */}
          {editingItem && (
            <label className="flex cursor-pointer items-center justify-between rounded-2xl border border-amber-200/80 bg-amber-50/70 p-3 dark:border-amber-800/50 dark:bg-amber-950/25">
              <div className="flex items-center gap-2">
                <Star
                  className={`h-4 w-4 ${
                    form.isFeatured
                      ? "fill-amber-500 text-amber-500"
                      : "text-slate-400"
                  }`}
                />
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    Mark as Featured on Home Page
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Up to 3 marked/recent personalities appear on the Home page.
                  </p>
                </div>
              </div>
              <input
                type="checkbox"
                checked={form.isFeatured}
                onChange={(e) =>
                  setForm((p) => ({ ...p, isFeatured: e.target.checked }))
                }
                className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
              />
            </label>
          )}

          {/* Footer */}
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-3 dark:border-slate-800">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="rounded-xl border border-slate-200 px-4 py-2 font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploadingImage}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-5 py-2 font-semibold text-white shadow-sm hover:bg-emerald-700 disabled:opacity-60"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{saving ? "Saving..." : "Save"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default NotablePersonalityModal;
