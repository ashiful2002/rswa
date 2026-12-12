import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import Swal from "sweetalert2";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {
  Flag,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  Settings,
  Search,
  Trash2,
  FileDown,
  RefreshCw,
  Mail,
  Lock,
  Unlock,
  ArrowUpDown,
} from "lucide-react";
import { API_ENDPOINTS } from "../../../config/api";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import useDebounce from "../../../hooks/useDebounce";
import useUserRole from "../../../hooks/useUserRole/UseUserRole";
import Pagination from "../../../Components/shared/Pagination";
import EventEmailModal from "../../../Components/Dashboard/EventEmailModal";
import { formatDonorDate } from "../../../utils/formatDonorDate";
import logo from "../../../assets/logo.png";

const loadAndCropLogo = (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = url;
    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = 128;
      canvas.height = 128;
      const ctx = canvas.getContext("2d");
      const size = Math.min(img.width, img.height);
      const x = (img.width - size) / 2;
      const y = (img.height - size) / 2;
      ctx.drawImage(img, x, y, size, size, 0, 0, 128, 128);
      resolve(canvas.toDataURL("image/png"));
    };
    img.onerror = () => resolve(null);
  });
};

const STATUS_BADGES = {
  verified:
    "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300",
  pending:
    "bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300",
  rejected: "bg-rose-50 text-rose-700 dark:bg-rose-950/60 dark:text-rose-300",
};

const DashboardMarathon = () => {
  const axiosSecure = useAxiosSecure();
  const { role } = useUserRole();
  const canManageSettings = role === "super_admin" || role === "admin";
  const isSuperAdmin = role === "super_admin";

  const [genderFilter, setGenderFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [exportingPDF, setExportingPDF] = useState(false);

  // Settings modal state
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsForm, setSettingsForm] = useState({
    maleSlotLimit: 55,
    femaleSlotLimit: 16,
    registrationFee: 55,
    bKash: "",
    Nagad: "",
    Rocket: "",
    isOpen: true,
  });
  const [savingSettings, setSavingSettings] = useState(false);
  const [togglingStatus, setTogglingStatus] = useState(false);
  const [isEmailModalOpen, setIsEmailModalOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 400);

  // Fetch summary (slot limits + counts + payment numbers)
  const { data: summary, refetch: refetchSummary } = useQuery({
    queryKey: ["marathonSummary"],
    queryFn: async () => {
      const res = await axiosSecure.get(`${API_ENDPOINTS.MARATHON}/summary`);
      return res?.data?.data || null;
    },
    staleTime: 30 * 1000,
  });

  // Fetch paginated registrations
  const {
    data: regResponse,
    isLoading,
    refetch: refetchRegistrations,
  } = useQuery({
    queryKey: [
      "marathonRegistrations",
      {
        gender: genderFilter,
        category: categoryFilter,
        paymentStatus: statusFilter,
        sortOrder,
        search: debouncedSearch,
        page,
        limit,
      },
    ],
    queryFn: async () => {
      const res = await axiosSecure.get(API_ENDPOINTS.MARATHON, {
        params: {
          gender: genderFilter,
          category: categoryFilter,
          paymentStatus: statusFilter,
          sortOrder,
          search: debouncedSearch,
          page,
          limit,
        },
      });
      return res.data;
    },
    placeholderData: keepPreviousData,
  });

  const registrations = regResponse?.data || [];
  const totalPages = regResponse?.meta?.totalPages || 1;

  const openSettingsModal = () => {
    setSettingsForm({
      maleSlotLimit: summary?.maleSlotLimit ?? 55,
      femaleSlotLimit: summary?.femaleSlotLimit ?? 16,
      registrationFee: summary?.registrationFee ?? 55,
      bKash: summary?.paymentNumbers?.bKash || "",
      Nagad: summary?.paymentNumbers?.Nagad || "",
      Rocket: summary?.paymentNumbers?.Rocket || "",
      isOpen: summary?.isOpen ?? true,
    });
    setIsSettingsOpen(true);
  };

  const handleToggleRegistration = async () => {
    const currentlyOpen = summary?.isOpen ?? true;
    const nextOpen = !currentlyOpen;
    const confirm = await Swal.fire({
      title: nextOpen ? "Open Registration?" : "Close Registration?",
      text: nextOpen
        ? "Runners will be able to submit new marathon registrations."
        : "The marathon registration form will be closed for new submissions.",
      icon: nextOpen ? "question" : "warning",
      showCancelButton: true,
      confirmButtonColor: nextOpen ? "#059669" : "#dc2626",
      cancelButtonColor: "#64748b",
      confirmButtonText: nextOpen ? "Yes, Open Form" : "Yes, Close Form",
    });

    if (!confirm.isConfirmed) return;

    setTogglingStatus(true);
    try {
      await axiosSecure.patch(`${API_ENDPOINTS.MARATHON}/settings`, {
        isOpen: nextOpen,
      });
      await refetchSummary();
      Swal.fire(
        nextOpen ? "Opened!" : "Closed!",
        `Marathon registration is now ${nextOpen ? "open" : "closed"}.`,
        "success",
      );
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update registration status.",
        "error",
      );
    } finally {
      setTogglingStatus(false);
    }
  };

  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await axiosSecure.patch(`${API_ENDPOINTS.MARATHON}/settings`, {
        maleSlotLimit: Number(settingsForm.maleSlotLimit),
        femaleSlotLimit: Number(settingsForm.femaleSlotLimit),
        registrationFee: Number(settingsForm.registrationFee),
        paymentNumbers: {
          bKash: settingsForm.bKash,
          Nagad: settingsForm.Nagad,
          Rocket: settingsForm.Rocket,
        },
        isOpen: settingsForm.isOpen,
      });
      await refetchSummary();
      setIsSettingsOpen(false);
      Swal.fire(
        "Saved!",
        "Marathon slot limits and payment settings updated.",
        "success",
      );
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update settings.",
        "error",
      );
    } finally {
      setSavingSettings(false);
    }
  };

  const handleStatusChange = async (reg, newStatus) => {
    const isVerify = newStatus === "verified";
    const confirm = await Swal.fire({
      title: isVerify ? "Verify Payment?" : "Reject Payment?",
      text: `${isVerify ? "Verify" : "Reject"} ${reg.name}'s ${reg.paymentMethod} payment (TrxID: ${reg.transactionId})?`,
      icon: isVerify ? "question" : "warning",
      showCancelButton: true,
      confirmButtonColor: isVerify ? "#059669" : "#d97706",
      cancelButtonColor: "#64748b",
      confirmButtonText: isVerify ? "Yes, Verify" : "Yes, Reject",
    });

    if (!confirm.isConfirmed) return;

    try {
      await axiosSecure.patch(`${API_ENDPOINTS.MARATHON}/${reg._id}/status`, {
        paymentStatus: newStatus,
      });
      refetchRegistrations();
      refetchSummary();
      Swal.fire({
        icon: "success",
        title: isVerify ? "Payment Verified" : "Payment Rejected",
        timer: 1500,
        showConfirmButton: false,
      });
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update status.",
        "error",
      );
    }
  };

  const handleDelete = async (reg) => {
    const confirm = await Swal.fire({
      title: "Delete Registration?",
      text: `Remove ${reg.name} (${reg.transactionId})?`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#dc2626",
      confirmButtonText: "Yes, Delete",
    });
    if (!confirm.isConfirmed) return;

    try {
      await axiosSecure.delete(`${API_ENDPOINTS.MARATHON}/${reg._id}`);
      refetchRegistrations();
      refetchSummary();
      Swal.fire("Deleted", "Registration removed.", "success");
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to delete registration.",
        "error",
      );
    }
  };

  const handleExportPDF = async () => {
    setExportingPDF(true);
    try {
      const res = await axiosSecure.get(API_ENDPOINTS.MARATHON, {
        params: {
          gender: genderFilter,
          category: categoryFilter,
          paymentStatus: statusFilter,
          search: debouncedSearch,
          page: 1,
          limit: 500,
        },
      });
      const rawRows = res?.data?.data || [];
      const rows = [...rawRows].sort(
        (a, b) => new Date(a.createdAt || 0) - new Date(b.createdAt || 0),
      );

      if (rows.length === 0) {
        Swal.fire({
          icon: "info",
          title: "No Data to Export",
          text: "No marathon registrations match the current filters.",
          confirmButtonColor: "#059669",
        });
        return;
      }

      const doc = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      // RSWA Emerald Header Banner
      doc.setFillColor(5, 150, 105);
      doc.rect(0, 0, 297, 22, "F");

      doc.setTextColor(255, 255, 255);
      doc.setFontSize(15);
      doc.setFont("helvetica", "bold");
      doc.text("Rowmari Students Welfare Association (RSWA)", 14, 11);

      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text("Victory Day Mini Marathon 2026 — Runners Report", 14, 17);

      // Render logo on the top right
      try {
        const logoDataUrl = await loadAndCropLogo(logo);
        if (logoDataUrl) {
          doc.addImage(logoDataUrl, "PNG", 268, 4, 14, 14);
        }
      } catch (logoErr) {
        console.error("Failed to load logo for PDF:", logoErr);
      }

      // Meta info section
      doc.setTextColor(51, 65, 85);
      doc.setFontSize(9);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 28);
      doc.text(`Total Runners: ${rows.length}`, 120, 28);
      const activeFilters = [
        genderFilter !== "all" ? genderFilter : null,
        categoryFilter !== "all" ? categoryFilter : null,
        statusFilter !== "all" ? statusFilter : null,
      ]
        .filter(Boolean)
        .join(", ");
      doc.text(
        `Filter: ${activeFilters || "All Runners"}${debouncedSearch ? ` | Search: "${debouncedSearch}"` : ""}`,
        190,
        28,
      );

      autoTable(doc, {
        startY: 32,
        margin: { left: 14, right: 14 },
        theme: "striped",
        styles: {
          overflow: "linebreak",
          cellPadding: 2.2,
        },
        headStyles: {
          fillColor: [5, 150, 105],
          textColor: [255, 255, 255],
          fontStyle: "bold",
          fontSize: 8.5,
        },
        bodyStyles: {
          fontSize: 8,
          textColor: [30, 41, 59],
        },
        alternateRowStyles: {
          fillColor: [241, 245, 249],
        },
        head: [
          [
            "#",
            "Name",
            "Category",
            "Gender",
            "T-Shirt",
            "Mobile",
            "Institute",
            "Method",
            "Sender",
            "TrxID",
            "Status",
          ],
        ],
        body: rows.map((r, i) => [
          i + 1,
          r.name || "",
          r.category || "",
          r.gender || "",
          r.tShirtSize || "-",
          r.mobileNumber || "",
          r.institutionOrOccupation || "",
          r.paymentMethod || "",
          r.senderMobileNumber || "",
          r.transactionId || "",
          r.paymentStatus || "",
        ]),
        columnStyles: {
          0: { cellWidth: 9 },
          1: { cellWidth: 34 },
          2: { cellWidth: 24 },
          3: { cellWidth: 16 },
          4: { cellWidth: 14, halign: "center" },
          5: { cellWidth: 25 },
          6: { cellWidth: 42 },
          7: { cellWidth: 18 },
          8: { cellWidth: 25 },
          9: { cellWidth: 32 },
          10: { cellWidth: 18 },
        },
        didDrawPage: (dataArg) => {
          const str = `Page ${doc.internal.getNumberOfPages()}`;
          doc.setFontSize(8);
          doc.setTextColor(148, 163, 184);
          doc.text(
            str,
            dataArg.settings.margin.left,
            doc.internal.pageSize.height - 8,
          );
          doc.text(
            "RSWA Official Dashboard Report",
            doc.internal.pageSize.width - 60,
            doc.internal.pageSize.height - 8,
          );
        },
      });

      const fileName = `RSWA_Marathon_2026_Runners_${new Date()
        .toISOString()
        .slice(0, 10)}.pdf`;
      doc.save(fileName);

      Swal.fire({
        icon: "success",
        title: "PDF Exported!",
        text: `Exported ${rows.length} runner entries to PDF successfully.`,
        confirmButtonColor: "#059669",
      });
    } catch {
      Swal.fire("Error", "Failed to export PDF.", "error");
    } finally {
      setExportingPDF(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="flex items-center gap-2 text-2xl font-bold text-slate-800 dark:text-white">
            <Flag className="h-6 w-6 text-emerald-600" />
            <span>Victory Day Mini Marathon 2026</span>
          </h2>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Verify TrxID payments, manage race categories, and upgrade
            Male/Female slot limits.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              refetchRegistrations();
              refetchSummary();
            }}
            className="rounded-xl border border-slate-200 bg-card p-2.5 text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-300 dark:hover:!bg-slate-800"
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
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-card px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-800 dark:!bg-slate-900 dark:text-slate-200 dark:hover:!bg-slate-800"
          >
            <FileDown className="h-4 w-4 text-emerald-600" />
            <span>{exportingPDF ? "Exporting..." : "Export PDF"}</span>
          </button>

          {isSuperAdmin && (
            <>
              <button
                type="button"
                onClick={handleToggleRegistration}
                disabled={togglingStatus}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                  (summary?.isOpen ?? true)
                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                }`}
                title="Manually open or close the marathon registration form"
              >
                {(summary?.isOpen ?? true) ? (
                  <>
                    <Lock className="h-4 w-4" />
                    <span>{togglingStatus ? "Updating..." : "Close Form"}</span>
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    <span>{togglingStatus ? "Updating..." : "Open Form"}</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setIsEmailModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
              >
                <Mail className="h-4 w-4" />
                <span>Send Email</span>
              </button>
            </>
          )}

          {canManageSettings && (
            <button
              type="button"
              onClick={openSettingsModal}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white shadow-sm hover:bg-emerald-700"
            >
              <Settings className="h-4 w-4" />
              <span>Slot &amp; Payment Settings</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Total Runners</span>
            <Users className="h-4 w-4 text-emerald-600" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary?.totalRegistered ?? 0}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>4.5 KM (Male)</span>
            <span className="font-semibold text-emerald-600 dark:text-emerald-400">
              {summary?.maleRemaining ?? 55} left
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary?.maleRegistered ?? 0}{" "}
            <span className="text-sm font-semibold text-slate-400">
              / {summary?.maleSlotLimit ?? 55}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>1.6 KM (Female)</span>
            <span className="font-semibold text-rose-500 dark:text-rose-400">
              {summary?.femaleRemaining ?? 16} left
            </span>
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            {summary?.femaleRegistered ?? 0}{" "}
            <span className="text-sm font-semibold text-slate-400">
              / {summary?.femaleSlotLimit ?? 16}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Verified / Pending</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div className="mt-2 text-2xl font-extrabold text-slate-900 dark:text-white">
            <span className="text-emerald-600 dark:text-emerald-400">
              {summary?.verifiedCount ?? 0}
            </span>{" "}
            <span className="text-sm font-semibold text-amber-500">
              / {summary?.pendingCount ?? 0} pending
            </span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200/80 bg-card p-4 dark:border-slate-800 dark:!bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={genderFilter}
            onChange={(e) => {
              setGenderFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Genders</option>
            <option value="Male">Male (4.5 KM)</option>
            <option value="Female">Female (1.6 KM)</option>
          </select>

          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200"
          >
            <option value="all">All Categories</option>
            <option value="Student">Student</option>
            <option value="Advisor RSWA">Advisor RSWA</option>
            <option value="General People">General People</option>
          </select>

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

          <button
            type="button"
            onClick={() => {
              setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
              setPage(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:!bg-slate-800 dark:text-slate-200 dark:hover:!bg-slate-700"
            title="Toggle registration sort order"
          >
            <ArrowUpDown className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>{sortOrder === "desc" ? "Newest First" : "Oldest First"}</span>
          </button>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search name, phone, TrxID..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-800 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          />
        </div>
      </div>

      {/* Registrations Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-card dark:border-slate-800 dark:!bg-slate-900">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-400">
                <th className="px-4 py-3">#</th>
                <th className="px-4 py-3">Runner</th>
                <th className="px-4 py-3">Category &amp; Gender</th>
                <th className="px-4 py-3">T-Shirt</th>
                <th className="px-4 py-3">Institute</th>
                <th className="px-4 py-3">Payment &amp; TrxID</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Time</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {isLoading ? (
                <tr>
                  <td colSpan="9" className="py-10 text-center text-slate-400">
                    Loading marathon registrations...
                  </td>
                </tr>
              ) : registrations.length === 0 ? (
                <tr>
                  <td colSpan="9" className="py-10 text-center text-slate-400">
                    No marathon registrations found.
                  </td>
                </tr>
              ) : (
                registrations.map((reg, idx) => {
                  const dateInfo = formatDonorDate(reg);
                  return (
                    <tr
                      key={reg._id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-4 py-3 text-slate-400">
                        {(page - 1) * limit + idx + 1}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900 dark:text-white">
                          {reg.name}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {reg.mobileNumber} • {reg.email}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          {reg.presentAddress}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          {reg.category}
                        </div>
                        <div className="text-[11px] text-slate-500">
                          {reg.gender === "Male"
                            ? "Male (5 KM)"
                            : "Female (2 KM)"}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="inline-flex min-w-[2rem] items-center justify-center rounded-lg border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {reg.tShirtSize || "—"}
                        </span>
                      </td>
                      <td className="max-w-[200px] truncate px-4 py-3 text-slate-600 dark:text-slate-300" title={reg.institutionOrOccupation}>
                        {reg.institutionOrOccupation}
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-800 dark:text-slate-100">
                          {reg.paymentMethod} ({reg.amount}৳)
                        </div>
                        <div className="font-mono text-[11px] text-emerald-600 dark:text-emerald-400">
                          TrxID: {reg.transactionId}
                        </div>
                        <div className="text-[11px] text-slate-400">
                          From: {reg.senderMobileNumber}
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-bold capitalize ${
                            STATUS_BADGES[reg.paymentStatus] ||
                            STATUS_BADGES.pending
                          }`}
                        >
                          {reg.paymentStatus}
                        </span>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-[11px] text-slate-500">
                        {dateInfo.full}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {reg.paymentStatus !== "verified" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(reg, "verified")
                              }
                              className="rounded-lg bg-emerald-50 p-1.5 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/60 dark:text-emerald-300"
                              title="Verify Payment"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </button>
                          )}
                          {reg.paymentStatus !== "rejected" && (
                            <button
                              type="button"
                              onClick={() =>
                                handleStatusChange(reg, "rejected")
                              }
                              className="rounded-lg bg-amber-50 p-1.5 text-amber-700 hover:bg-amber-100 dark:bg-amber-950/60 dark:text-amber-300"
                              title="Reject Payment"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          )}
                          {isSuperAdmin && (
                            <>
                              <button
                                type="button"
                                onClick={handleToggleRegistration}
                                disabled={togglingStatus}
                                className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-60 ${
                                  (summary?.isOpen ?? true)
                                    ? "border-rose-200 bg-rose-50 text-rose-700 hover:bg-rose-100 dark:border-rose-800/70 dark:bg-rose-950/50 dark:text-rose-300 dark:hover:bg-rose-900/60"
                                    : "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                                }`}
                                title="Manually open or close the marathon registration form"
                              >
                                {(summary?.isOpen ?? true) ? (
                                  <>
                                    <Lock className="h-4 w-4" />
                                    <span>
                                      {togglingStatus
                                        ? "Updating..."
                                        : "Close Form"}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Unlock className="h-4 w-4" />
                                    <span>
                                      {togglingStatus
                                        ? "Updating..."
                                        : "Open Form"}
                                    </span>
                                  </>
                                )}
                              </button>

                              <button
                                type="button"
                                onClick={() => setIsEmailModalOpen(true)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 dark:border-emerald-800/70 dark:bg-emerald-950/50 dark:text-emerald-300 dark:hover:bg-emerald-900/60"
                              >
                                <Mail className="h-4 w-4" />
                                <span>Send Email</span>
                              </button>
                            </>
                          )}

                          {canManageSettings && (
                            <button
                              type="button"
                              onClick={() => handleDelete(reg)}
                              className="rounded-lg bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 dark:bg-rose-950/60 dark:text-rose-400"
                              title="Delete Registration"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          )}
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

      {/* Slot & Payment Settings Modal */}
      {isSettingsOpen && (
        <div className="backdrop-blur-xs fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4">
          <form
            onSubmit={handleSaveSettings}
            className="w-full max-w-md space-y-4 rounded-2xl border border-slate-200/80 bg-card p-6 shadow-xl dark:border-slate-800 dark:!bg-slate-900"
          >
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">
              Marathon Slot &amp; Payment Settings
            </h3>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Male Slot Limit (4.5 KM)
                </label>
                <input
                  type="number"
                  min="1"
                  value={settingsForm.maleSlotLimit}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      maleSlotLimit: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Female Slot Limit (1.6 KM)
                </label>
                <input
                  type="number"
                  min="1"
                  value={settingsForm.femaleSlotLimit}
                  onChange={(e) =>
                    setSettingsForm((p) => ({
                      ...p,
                      femaleSlotLimit: e.target.value,
                    }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  required
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                Registration Fee (৳)
              </label>
              <input
                type="number"
                min="0"
                value={settingsForm.registrationFee}
                onChange={(e) =>
                  setSettingsForm((p) => ({
                    ...p,
                    registrationFee: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                required
              />
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  bKash Number
                </label>
                <input
                  type="text"
                  value={settingsForm.bKash}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, bKash: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Nagad Number
                </label>
                <input
                  type="text"
                  value={settingsForm.Nagad}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, Nagad: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Rocket Number
                </label>
                <input
                  type="text"
                  value={settingsForm.Rocket}
                  onChange={(e) =>
                    setSettingsForm((p) => ({ ...p, Rocket: e.target.value }))
                  }
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setIsSettingsOpen(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 dark:border-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={savingSettings}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60"
              >
                {savingSettings ? "Saving..." : "Save Settings"}
              </button>
            </div>
          </form>
        </div>
      )}

      {isSuperAdmin && (
        <EventEmailModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          endpoint={`${API_ENDPOINTS.MARATHON}/send-email`}
          eventTitle="Victory Day Mini Marathon 2026"
          filters={{
            status: statusFilter,
            gender: genderFilter,
            category: categoryFilter,
            search: debouncedSearch,
          }}
          filterSummary={[
            statusFilter !== "all" ? `Status: ${statusFilter}` : null,
            genderFilter !== "all" ? `Gender: ${genderFilter}` : null,
            categoryFilter !== "all" ? `Category: ${categoryFilter}` : null,
            debouncedSearch.trim()
              ? `Search: "${debouncedSearch.trim()}"`
              : null,
          ].filter(Boolean)}
          recipientCount={regResponse?.meta?.total ?? registrations.length}
          templates={[
            {
              id: "race-day-bib",
              label: "Race Day & Bib Info",
              subject:
                "Your Bib & Race Details — Victory Day Mini Marathon 2026 ({{bibNumber}})",
              message:
                "Hi {{name}},\n\nYour registration for Victory Day Mini Marathon 2026 | Season 02 is confirmed!\n\nRunner Details:\n- Bib Number: {{bibNumber}}\n- Category: {{category}}\n- Race Category: {{gender}} ({{distance}})\n- T-Shirt Size: {{tShirtSize}}\n- Starting Time: {{startTime}} (18 December 2026)\n- Starting Point: {{location}}\n\nPlease arrive at least 30 minutes before your race start time.\n\nSee you at the starting line!",
            },
            {
              id: "schedule-reminder",
              label: "Schedule Reminder",
              subject:
                "Reminder: Victory Day Mini Marathon 2026 Starts at {{startTime}}",
              message:
                "Hi {{name}},\n\nThis is a friendly reminder for Victory Day Mini Marathon 2026 on 18 December 2026.\n\n- Your Bib Number: {{bibNumber}}\n- Race: {{distance}} ({{gender}})\n- Start Time: {{startTime}}\n- Location: {{location}}\n\nBest of luck!",
            },
          ]}
          placeholders={[
            { key: "name", label: "Name" },
            { key: "bibNumber", label: "Bib Number" },
            { key: "category", label: "Category" },
            { key: "tShirtSize", label: "T-Shirt Size" },
            { key: "gender", label: "Gender" },
            { key: "distance", label: "Distance" },
            { key: "startTime", label: "Start Time" },
            { key: "location", label: "Location" },
          ]}
          sampleData={
            registrations[0]
              ? {
                  name: registrations[0].name || "Runner Name",
                  bibNumber: registrations[0].bibNumber || "RSWA-012",
                  category: registrations[0].category || "Student",
                  tShirtSize: registrations[0].tShirtSize || "L",
                  gender: registrations[0].gender || "Male",
                  distance:
                    registrations[0].gender === "Female" ? "2 KM" : "5 KM",
                  startTime:
                    registrations[0].gender === "Female"
                      ? "6:45 AM"
                      : "6:30 AM",
                  location: "Bholamor (Shapla Chattar), Tura Road, Rowmari",
                }
              : {
                  name: "Sample Runner",
                  bibNumber: "RSWA-012",
                  category: "Student",
                  tShirtSize: "L",
                  gender: "Male",
                  distance: "5 KM",
                  startTime: "6:30 AM",
                  location: "Bholamor (Shapla Chattar), Tura Road, Rowmari",
                }
          }
        />
      )}
    </div>
  );
};

export default DashboardMarathon;
