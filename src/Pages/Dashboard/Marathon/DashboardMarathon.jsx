import { useState } from "react";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { API_ENDPOINTS } from "../../../config/api";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import useDebounce from "../../../hooks/useDebounce";
import useUserRole from "../../../hooks/useUserRole/UseUserRole";
import EventEmailModal from "../../../Components/Dashboard/EventEmailModal";
import logo from "../../../assets/logo.png";
import { exportMarathonRegistrationsPdf } from "../../../Components/Dashboard/Marathon/marathonPdfExport";
import MarathonDashboardHeader from "../../../Components/Dashboard/Marathon/MarathonDashboardHeader";
import MarathonKpiCards from "../../../Components/Dashboard/Marathon/MarathonKpiCards";
import MarathonFiltersBar from "../../../Components/Dashboard/Marathon/MarathonFiltersBar";
import MarathonRegistrationsTable from "../../../Components/Dashboard/Marathon/MarathonRegistrationsTable";
import MarathonSettingsModal from "../../../Components/Dashboard/Marathon/MarathonSettingsModal";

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
    allowedCategories: ["Student", "Advisor RSWA", "General People"],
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
      allowedCategories: summary?.allowedCategories?.length
        ? summary.allowedCategories
        : ["Student", "Advisor RSWA", "General People"],
    });
    setIsSettingsOpen(true);
  };

  const allowedCategories = summary?.allowedCategories?.length
    ? summary.allowedCategories
    : ["Student", "Advisor RSWA", "General People"];
  const isAdvisorsOnly =
    allowedCategories.length === 1 && allowedCategories[0] === "Advisor RSWA";

  const handleToggleAdvisorsOnly = async () => {
    const nextAdvisorsOnly = !isAdvisorsOnly;
    const confirm = await Swal.fire({
      title: nextAdvisorsOnly
        ? "Open for Advisors Only?"
        : "Allow All Categories?",
      text: nextAdvisorsOnly
        ? "This will open the Marathon form exclusively for Advisor RSWA."
        : "Students, Advisors, and General People will all be able to register.",
      icon: "question",
      showCancelButton: true,
      confirmButtonColor: "#059669",
      cancelButtonColor: "#64748b",
      confirmButtonText: nextAdvisorsOnly
        ? "Yes, Advisors Only"
        : "Yes, Allow All",
    });

    if (!confirm.isConfirmed) return;

    setTogglingStatus(true);
    try {
      await axiosSecure.patch(`${API_ENDPOINTS.MARATHON}/settings`, {
        ...(nextAdvisorsOnly ? { isOpen: true } : {}),
        allowedCategories: nextAdvisorsOnly
          ? ["Advisor RSWA"]
          : ["Student", "Advisor RSWA", "General People"],
      });
      await refetchSummary();
      Swal.fire(
        "Updated!",
        nextAdvisorsOnly
          ? "Marathon form is now open for Advisor RSWA only."
          : "All runner categories are now allowed.",
        "success",
      );
    } catch (err) {
      Swal.fire(
        "Error",
        err.response?.data?.message || "Failed to update allowed categories.",
        "error",
      );
    } finally {
      setTogglingStatus(false);
    }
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
        allowedCategories: settingsForm.allowedCategories,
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

      await exportMarathonRegistrationsPdf({
        rows,
        genderFilter,
        categoryFilter,
        statusFilter,
        debouncedSearch,
        logoUrl: logo,
      });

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
      <MarathonDashboardHeader
        isLoading={isLoading}
        exportingPDF={exportingPDF}
        isSuperAdmin={isSuperAdmin}
        canManageSettings={canManageSettings}
        isFormOpen={summary?.isOpen ?? true}
        isAdvisorsOnly={isAdvisorsOnly}
        togglingStatus={togglingStatus}
        onRefresh={() => {
          refetchRegistrations();
          refetchSummary();
        }}
        onExportPDF={handleExportPDF}
        onToggleRegistration={handleToggleRegistration}
        onToggleAdvisorsOnly={handleToggleAdvisorsOnly}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
        onOpenSettingsModal={openSettingsModal}
      />

      <MarathonKpiCards summary={summary} />

      <MarathonFiltersBar
        genderFilter={genderFilter}
        onGenderChange={(val) => {
          setGenderFilter(val);
          setPage(1);
        }}
        categoryFilter={categoryFilter}
        onCategoryChange={(val) => {
          setCategoryFilter(val);
          setPage(1);
        }}
        statusFilter={statusFilter}
        onStatusChange={(val) => {
          setStatusFilter(val);
          setPage(1);
        }}
        sortOrder={sortOrder}
        onToggleSortOrder={() => {
          setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"));
          setPage(1);
        }}
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
      />

      <MarathonRegistrationsTable
        isLoading={isLoading}
        registrations={registrations}
        page={page}
        limit={limit}
        totalPages={totalPages}
        onPageChange={setPage}
        isSuperAdmin={isSuperAdmin}
        canManageSettings={canManageSettings}
        isFormOpen={summary?.isOpen ?? true}
        togglingStatus={togglingStatus}
        onStatusChange={handleStatusChange}
        onToggleRegistration={handleToggleRegistration}
        onOpenEmailModal={() => setIsEmailModalOpen(true)}
        onDelete={handleDelete}
      />

      <MarathonSettingsModal
        isOpen={isSettingsOpen}
        settingsForm={settingsForm}
        setSettingsForm={setSettingsForm}
        savingSettings={savingSettings}
        onClose={() => setIsSettingsOpen(false)}
        onSubmit={handleSaveSettings}
      />

      {isSuperAdmin && (
        <EventEmailModal
          isOpen={isEmailModalOpen}
          onClose={() => setIsEmailModalOpen(false)}
          endpoint={`${API_ENDPOINTS.MARATHON}/send-email`}
          recipientsEndpoint={API_ENDPOINTS.MARATHON}
          defaultSortOrder={sortOrder}
          enableCertificateOption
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
            {
              id: "e-certificate",
              label: "E-Certificate",
              attachCertificate: true,
              subject:
                "Your E-Certificate — Victory Day Mini Marathon 2026 | Season 02",
              message:
                "Hi {{name}},\n\nCongratulations on completing the Victory Day Mini Marathon 2026 | Season 02 ({{distance}})!\n\nPlease find your personalized Certificate of Appreciation attached to this email (Bib: {{bibNumber}}).\n\nThank you for running with Rowmari Students Welfare Association (RSWA)!",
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
