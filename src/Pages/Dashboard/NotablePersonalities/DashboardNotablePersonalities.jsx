import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Swal from "sweetalert2";
import {
  BookOpen,
  Download,
  ExternalLink,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  User,
} from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import useDebounce from "../../../hooks/useDebounce";
import Pagination from "../../../Components/shared/Pagination";
import { PERSONALITY_CATEGORIES } from "../../Home/NotablePersonalities";
import { NOTABLE_PERSONALITIES } from "../../../data/notablePersonalities";
import { uploadToImgBB } from "../../../utils/uploadImage";
import NotablePersonalityModal from "../../../Components/Dashboard/NotablePersonalities/NotablePersonalityModal";

const DashboardNotablePersonalities = () => {
  const axiosSecure = useAxiosSecure();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [featured, setFeatured] = useState("all");
  const [page, setPage] = useState(1);
  const limit = 10;

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);

  const debouncedSearch = useDebounce(search, 350);

  const {
    data: response,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: [
      "dashboardNotablePersonalities",
      { search: debouncedSearch, category, featured, page, limit },
    ],
    queryFn: async () => {
      const res = await axiosSecure.get(API_ENDPOINTS.NOTABLE_PERSONALITIES, {
        params: {
          search: debouncedSearch,
          category,
          featured,
          page,
          limit,
        },
      });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const { data: dbCategories = [], refetch: refetchCategories } = useQuery({
    queryKey: ["notablePersonalityCategories"],
    queryFn: async () => {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.NOTABLE_PERSONALITIES}/categories`,
      );
      return res?.data?.data || [];
    },
    staleTime: 60 * 1000,
  });

  const categoryOptions = Array.from(
    new Set([...PERSONALITY_CATEGORIES, ...dbCategories]),
  );

  const items = response?.data || [];
  const total = response?.meta?.total ?? 0;
  const totalPages = response?.meta?.totalPages ?? 1;

  const handleOpenCreate = () => {
    setEditingItem(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleSave = async (payload) => {
    setSaving(true);
    try {
      if (editingItem?._id) {
        await axiosSecure.patch(
          `${API_ENDPOINTS.NOTABLE_PERSONALITIES}/${editingItem._id}`,
          payload,
        );
        Swal.fire("Updated!", "Notable personality updated.", "success");
      } else {
        await axiosSecure.post(API_ENDPOINTS.NOTABLE_PERSONALITIES, payload);
        Swal.fire("Created!", "Notable personality added.", "success");
      }
      setIsModalOpen(false);
      setEditingItem(null);
      refetch();
      refetchCategories();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to save notable personality.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleToggleFeatured = async (item) => {
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.NOTABLE_PERSONALITIES}/${item._id}`,
        { isFeatured: !item.isFeatured },
      );
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update featured status.",
        "error",
      );
    }
  };

  const handleImportDefaults = async () => {
    setImporting(true);
    try {
      const categoryByIndex = [
        "ভাষা আন্দোলন ও মুক্তিযুদ্ধ",
        "শিক্ষা ও গবেষণা",
        "ক্রীড়া ও সংস্কৃতি",
      ];

      for (let i = 0; i < NOTABLE_PERSONALITIES.length; i += 1) {
        const p = NOTABLE_PERSONALITIES[i];
        let imageUrl = "";
        if (p.image) {
          try {
            const imgRes = await fetch(p.image);
            const blob = await imgRes.blob();
            const file = new File([blob], `personality-${i + 1}.jpg`, {
              type: blob.type || "image/jpeg",
            });
            imageUrl = (await uploadToImgBB(file)) || "";
          } catch {
            imageUrl = "";
          }
        }

        await axiosSecure.post(API_ENDPOINTS.NOTABLE_PERSONALITIES, {
          name: p.name,
          title: p.title,
          category: categoryByIndex[i] || PERSONALITY_CATEGORIES[0],
          lifespan: p.lifespan || "",
          birthplace: p.birthplace || "",
          image: imageUrl,
          summary: p.summary,
          fullBio: p.fullBio || [],
          contributions: p.contributions || [],
          books: p.books || [],
          source: p.source || "",
          isFeatured: true,
          displayOrder: i + 1,
        });
      }

      Swal.fire(
        "Imported!",
        "The 3 default notable personalities are now in your dashboard.",
        "success",
      );
      refetch();
    } catch (err) {
      Swal.fire(
        "Import Failed",
        err.response?.data?.message || "Could not import default entries.",
        "error",
      );
    } finally {
      setImporting(false);
    }
  };

  const handleDelete = async (item) => {
    const confirm = await Swal.fire({
      title: "Delete Personality?",
      text: `Are you sure you want to delete "${item.name}"?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      await axiosSecure.delete(
        `${API_ENDPOINTS.NOTABLE_PERSONALITIES}/${item._id}`,
      );
      Swal.fire("Deleted!", "Notable personality removed.", "success");
      refetch();
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to delete.",
        "error",
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-white">
            <BookOpen className="h-6 w-6 text-emerald-600" />
            <span>Notable Personalities ({total})</span>
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Create, edit, and feature up to 3 biographies for the Home page.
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

          {total === 0 && (
            <button
              type="button"
              disabled={importing}
              onClick={handleImportDefaults}
              className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-60 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300"
            >
              {importing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              <span>
                {importing ? "Importing..." : "Import Existing 3"}
              </span>
            </button>
          )}

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            <span>Add Personality</span>
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            {categoryOptions.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          <select
            value={featured}
            onChange={(e) => {
              setFeatured(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Status</option>
            <option value="true">Featured on Home</option>
            <option value="false">Not Featured</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, title, birthplace..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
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
                <th className="px-4 py-3">Personality</th>
                <th className="px-4 py-3">Category</th>
                <th className="px-4 py-3">Home Featured</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-400">
                    Loading notable personalities...
                  </td>
                </tr>
              ) : items.length === 0 ? (
                <tr>
                  <td colSpan="5" className="py-10 text-center text-slate-400">
                    No notable personalities found. Click &ldquo;Add
                    Personality&rdquo; to create one.
                  </td>
                </tr>
              ) : (
                items.map((item, idx) => (
                  <tr
                    key={item._id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 text-slate-400">
                      {(page - 1) * limit + idx + 1}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="h-10 w-10 shrink-0 rounded-xl object-cover object-top"
                          />
                        ) : (
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                            <User className="h-5 w-5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="font-bold text-slate-900 dark:text-white">
                            {item.name}
                          </div>
                          <div className="line-clamp-1 text-[11px] text-slate-500 dark:text-slate-400">
                            {item.title}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span className="inline-block rounded-lg bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
                        {item.category || "অন্যান্য"}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleFeatured(item)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition-colors ${
                          item.isFeatured
                            ? "bg-amber-50 text-amber-700 ring-1 ring-amber-300 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-700/60"
                            : "bg-slate-100 text-slate-500 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-400"
                        }`}
                      >
                        <Star
                          className={`h-3 w-3 ${
                            item.isFeatured ? "fill-amber-500 text-amber-500" : ""
                          }`}
                        />
                        <span>{item.isFeatured ? "Featured" : "Mark"}</span>
                      </button>
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <Link
                          to={`/notable-personalities/${item._id}`}
                          className="rounded-lg bg-slate-100 p-1.5 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300"
                          title="View Details"
                        >
                          <ExternalLink className="h-4 w-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(item)}
                          className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                          title="Edit"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(item)}
                          className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400"
                          title="Delete"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {totalPages > 1 && (
        <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
      )}

      <NotablePersonalityModal
        isOpen={isModalOpen}
        editingItem={editingItem}
        categories={categoryOptions}
        onClose={() => setIsModalOpen(false)}
        onSave={handleSave}
        saving={saving}
      />
    </div>
  );
};

export default DashboardNotablePersonalities;
