import { useEffect, useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import axios from "axios";
import { ArrowLeft, BookOpen, Search, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";
import { API_ENDPOINTS } from "../../config/api";
import useDebounce from "../../hooks/useDebounce";
import SEO from "../../Components/shared/SEO";
import Pagination from "../../Components/shared/Pagination";
import NotablePersonalityCard from "../../Components/Home/NotablePersonalityCard";
import { NOTABLE_PERSONALITIES } from "../../data/notablePersonalities";

export const PERSONALITY_CATEGORIES = [
  "ভাষা আন্দোলন ও মুক্তিযুদ্ধ",
  "শিক্ষা ও গবেষণা",
  "ক্রীড়া ও সংস্কৃতি",
  "সমাজসেবা",
  "অন্যান্য",
];

const NotablePersonalities = () => {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [featured, setFeatured] = useState("all");
  const [sort, setSort] = useState("default");
  const [page, setPage] = useState(1);
  const limit = 9;

  const debouncedSearch = useDebounce(search, 350);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [page]);

  const { data: response, isLoading } = useQuery({
    queryKey: [
      "notablePersonalities",
      { search: debouncedSearch, category, featured, sort, page, limit },
    ],
    queryFn: async () => {
      const res = await axios.get(API_ENDPOINTS.NOTABLE_PERSONALITIES, {
        params: {
          search: debouncedSearch,
          category,
          featured,
          sort,
          page,
          limit,
        },
      });
      return res.data;
    },
    placeholderData: keepPreviousData,
    staleTime: 60 * 1000,
  });

  const { data: dbCategories = [] } = useQuery({
    queryKey: ["notablePersonalityCategories"],
    queryFn: async () => {
      const res = await axios.get(
        `${API_ENDPOINTS.NOTABLE_PERSONALITIES}/categories`,
      );
      return res?.data?.data || [];
    },
    staleTime: 60 * 1000,
  });

  const categoryOptions = Array.from(
    new Set([...PERSONALITY_CATEGORIES, ...dbCategories]),
  );

  const apiItems = response?.data || [];
  const totalFromApi = response?.meta?.total ?? 0;
  const totalPages = response?.meta?.totalPages ?? 1;

  // Graceful fallback to static entries only when DB has 0 records and no filters are active
  const isUnfiltered =
    !debouncedSearch.trim() && category === "all" && featured === "all";
  const items =
    !isLoading && totalFromApi === 0 && isUnfiltered
      ? NOTABLE_PERSONALITIES
      : apiItems;

  return (
    <div className="min-h-screen bg-slate-50 py-6 transition-colors duration-200 dark:bg-slate-950 sm:py-10">
      <SEO
        title="রৌমারী বিখ্যাত ব্যাক্তিগণ | সকল জীবনী ও প্রবন্ধ | RSWA"
        description="রৌমারীর ভাষা সৈনিক, বীর মুক্তিযোদ্ধা, শিক্ষাবিদ, ক্রীড়াবিদ ও গুণীজনদের বিস্তারিত জীবনী ও অবদান।"
        keywords="রৌমারী বিখ্যাত ব্যাক্তিগণ, Rowmari Notable Personalities, RSWA Blog, Rowmari History"
        canonicalPath="/notable-personalities"
      />

      <div className="mx-auto max-w-6xl space-y-6 px-3 sm:space-y-8 sm:px-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="mb-3 inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-3 py-1.5 text-xs font-semibold text-emerald-700 no-underline shadow-xs transition-colors hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-emerald-300 dark:hover:!bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>হোম পেজ</span>
            </Link>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-3xl md:text-4xl">
              রৌমারী বিখ্যাত ব্যাক্তিগণ
            </h1>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-slate-600 dark:text-slate-400 sm:text-sm">
              রৌমারীর মাটি ও মানুষের গর্ব — যাঁদের ত্যাগ, শিক্ষা, ক্রীড়া ও
              অবদানে আলোকিত আমাদের জনপদ।
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <BookOpen className="h-3.5 w-3.5" />
            <span>মোট {totalFromApi || items.length}টি জীবনী</span>
          </span>
        </div>

        {/* Search & Filters */}
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:!bg-slate-900 sm:p-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="নাম, উপাধি বা স্থান দিয়ে খুঁজুন..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:text-sm"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 dark:text-slate-400">
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </span>

            <select
              value={category}
              onChange={(e) => {
                setCategory(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
            >
              <option value="all">সকল ক্যাটাগরি</option>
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
              <option value="all">সকল লেখা</option>
              <option value="true">নির্বাচিত (Featured)</option>
            </select>

            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
            >
              <option value="default">নির্বাচিত ও নতুন</option>
              <option value="newest">সর্বশেষ প্রকাশিত</option>
              <option value="oldest">পুরানো থেকে নতুন</option>
            </select>
          </div>
        </div>

        {/* Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div
                key={n}
                className="h-96 animate-pulse rounded-2xl border border-slate-200/80 bg-white dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl"
              />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="rounded-2xl border border-slate-200/80 bg-white p-10 text-center dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl">
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300">
              আপনার অনুসন্ধানের সাথে মিলে এমন কোনো তথ্য পাওয়া যায়নি।
            </p>
            <button
              type="button"
              onClick={() => {
                setSearch("");
                setCategory("all");
                setFeatured("all");
                setSort("default");
                setPage(1);
              }}
              className="mt-4 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700"
            >
              ফিল্টার রিসেট করুন
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
            {items.map((person) => (
              <NotablePersonalityCard
                key={person._id || person.id}
                person={person}
              />
            ))}
          </div>
        )}

        {totalPages > 1 && (
          <Pagination
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        )}
      </div>
    </div>
  );
};

export default NotablePersonalities;
