import { useState, useEffect, lazy, Suspense } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { Link, useSearchParams } from "react-router-dom";
import { MdBloodtype } from "react-icons/md";

import { normalizeBloodGroup } from "../utils/formatDonorDate";
import TabFilter from "../Components/shared/TabFilter";
import BloodHeader from "../Components/Blood/BloodHeader";
import BloodTable from "../Components/Blood/BloodTable";
import FAQSection from "../Components/shared/FAQSection";

const BLOOD_FAQS = [
  {
    question: "How do I find an emergency blood donor in Rowmari?",
    answer:
      "Select the required blood group tab (such as O(+)ve, A(+)ve, B(+)ve, or AB(+)ve) on the RSWA Blood Bank page, or search by location/name in the search bar. Click 'Show' next to a donor's phone number to view and call them immediately.",
  },
  {
    question: "Is RSWA Blood Bank (Rowmari Blood Bank) free to use?",
    answer:
      "Yes. RSWA Virtual Blood Bank is a 100% free, voluntary community service operated by Rowmari Students Welfare Association to connect patients in Rowmari and Kurigram with voluntary blood donors.",
  },
  {
    question: "How can I add my name to the Rowmari Blood Bank donor list?",
    answer:
      "Click the 'Add New Blood Group' button at the top of this page (or visit /add-bg) and fill out your name, blood group, SSC batch, present/permanent address, and contact number.",
  },
];
import {
  BLOOD_GROUP_TABS,
  fetchBloodData,
} from "../Components/Blood/bloodConstants";

const Pagination = lazy(() => import("../Components/shared/Pagination"));

const Blood = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlBloodGroup = normalizeBloodGroup(
    searchParams.get("bloodGroup") ||
      searchParams.get("Blood_Group") ||
      searchParams.get("group") ||
      "",
  );

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [debouncedSearch, setDebouncedSearch] = useState(
    searchParams.get("search") || "",
  );
  const [bloodGroupFilter, setBloodGroupFilter] = useState(urlBloodGroup);
  const [sortField] = useState("Name");
  const [sortOrder] = useState("asc");
  const [page, setPage] = useState(Number(searchParams.get("page")) || 1);
  const [limit] = useState(20);

  // Sync blood group if URL changes externally (e.g. back/forward navigation or shared link)
  useEffect(() => {
    if (urlBloodGroup !== bloodGroupFilter) {
      setBloodGroupFilter(urlBloodGroup);
      setPage(1);
    }
  }, [urlBloodGroup]);

  // Handle blood group change and synchronize URL search parameters
  const handleBloodGroupChange = (value) => {
    const normalized = normalizeBloodGroup(value);
    setBloodGroupFilter(normalized);
    setPage(1);
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (normalized) {
          next.set("bloodGroup", normalized);
        } else {
          next.delete("bloodGroup");
          next.delete("Blood_Group");
          next.delete("group");
        }
        next.delete("page");
        return next;
      },
      { replace: true },
    );
  };

  // Debounce search query input and sync to URL
  useEffect(() => {
    if (search === debouncedSearch) return;
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (search.trim()) {
            next.set("search", search.trim());
          } else {
            next.delete("search");
          }
          next.delete("page");
          return next;
        },
        { replace: true },
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [search, debouncedSearch, setSearchParams]);

  const { data, isLoading } = useQuery({
    queryKey: [
      "bloodData",
      {
        search: debouncedSearch,
        bloodGroup: bloodGroupFilter,
        sortField,
        sortOrder,
        page,
        limit,
      },
    ],
    queryFn: fetchBloodData,
    placeholderData: keepPreviousData,
  });

  const totalPages = data?.meta?.totalPages || data?.totalPages || 1;
  const totalDonors = data?.meta?.total ?? data?.total ?? 0;
  const bloodData = data?.data || [];

  const goToPage = (num) => {
    if (num >= 1 && num <= totalPages) {
      setPage(num);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (num > 1) {
            next.set("page", num);
          } else {
            next.delete("page");
          }
          return next;
        },
        { replace: true },
      );
    }
  };

  return (
    <div className="container mx-auto py-4">
      {/* Page Header & SEO Metadata */}
      <BloodHeader totalDonors={totalDonors} isLoading={isLoading} />

      {/* TabFilter: Blood Group Pills, Live Search & Add Action Button */}
      <TabFilter
        categories={BLOOD_GROUP_TABS}
        selectedCategory={bloodGroupFilter}
        setSelectedCategory={handleBloodGroupChange}
        searchQuery={search}
        setSearchQuery={setSearch}
        searchPlaceholder="Search donors by name, address, phone..."
        activeColor="emerald"
        className="mb-6"
        rightContent={
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              to="/add-bg"
              className="shadow-2xs inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white transition-all hover:bg-rose-700 active:scale-[0.98]"
            >
              <MdBloodtype className="text-base" />
              <span>Add New Blood Group</span>
            </Link>
          </div>
        }
      />

      {/* Donor Table Component */}
      <BloodTable
        donors={bloodData}
        isLoading={isLoading}
        page={page}
        limit={limit}
      />

      {/* Reusable Ellipsis Pagination */}
      <Suspense fallback={null}>
        <Pagination
          page={page}
          totalPages={totalPages}
          onPageChange={goToPage}
        />
      </Suspense>

      {/* Blood Bank FAQ + FAQPage JSON-LD */}
      <FAQSection
        title="RSWA Blood Bank — Frequently Asked Questions"
        subtitle="Everything you need to know about finding or becoming a blood donor in Rowmari."
        faqs={BLOOD_FAQS}
        schemaId="rswa-blood-faq-schema"
      />
    </div>
  );
};

export default Blood;
