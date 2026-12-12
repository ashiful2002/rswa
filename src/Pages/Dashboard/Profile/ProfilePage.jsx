import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Swal from "sweetalert2";
import { User, HeartHandshake } from "lucide-react";
import useAuth from "../../../hooks/useAuth";
import useAxiosSecure from "../../../hooks/useAxiosSecure/useAxiosSecure";
import { API_ENDPOINTS } from "../../../config/api";
import { uploadToImgBB } from "../../../utils/uploadImage";
import logo from "../../../assets/logo.png";
import {
  DONATION_TAGLINES,
  exportCanvasToJpegFile,
  loadImageForFrame,
  renderDonationFrame,
} from "./renderDonationFrame";
import {
  normalizeBloodGroup,
  todayISO,
  getEligibilityInfo,
  Toast,
  T,
  STATUS_STYLES,
} from "../../../Components/Profile/profileConstants";
import ProfileTabContent from "../../../Components/Profile/ProfileTabContent";
import DonationHeroCard from "../../../Components/Profile/DonationHeroCard";
import AddDonationCard from "../../../Components/Profile/AddDonationCard";
import DonationHistoryCard from "../../../Components/Profile/DonationHistoryCard";
import DonationSettingsCard from "../../../Components/Profile/DonationSettingsCard";
import EditDonationModal from "../../../Components/Profile/EditDonationModal";

/* -------------------------------------------------------------------------- */
/*  Page                                                                      */
/* -------------------------------------------------------------------------- */

const ProfilePage = ({ defaultTab = "profile" }) => {
  const { user } = useAuth();
  const axiosSecure = useAxiosSecure();

  const lang = "bn";
  const t = T.bn;
  const locale = "bn-BD";
  const nf = useMemo(() => new Intl.NumberFormat(locale), [locale]);

  const fmtDate = (value, month = "short") =>
    new Date(value).toLocaleDateString(locale, {
      year: "numeric",
      month,
      day: "numeric",
    });

  const [formData, setFormData] = useState({
    displayName: "",
    phone: "",
    bloodGroup: "",
    sscBatch: "",
    presentAddress: "",
    permanentAddress: "",
    showInBloodBank: true,
  });
  const [saving, setSaving] = useState(false);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [activeTab, setActiveTab] = useState(defaultTab);
  const [showTrackerSettings, setShowTrackerSettings] = useState(false);
  const [savingDonation, setSavingDonation] = useState(false);
  const [donationForm, setDonationForm] = useState({
    donationCount: 0,
    lastDonationDate: "",
    donationReminderOptIn: true,
  });
  const [newDonationSerial, setNewDonationSerial] = useState("");
  const [newDonationDate, setNewDonationDate] = useState(todayISO);
  const [newDonationNote, setNewDonationNote] = useState("");
  const [donationEntryMode, setDonationEntryMode] = useState("new"); // "new" | "backfill"
  const [newDonationPhotoFile, setNewDonationPhotoFile] = useState(null);
  const [newDonationPhotoPreview, setNewDonationPhotoPreview] = useState("");
  const [loadedPhotoImg, setLoadedPhotoImg] = useState(null);
  const [loadedLogoImg, setLoadedLogoImg] = useState(null);
  const [selectedTagline, setSelectedTagline] = useState(DONATION_TAGLINES[0]);
  const [isCustomTagline, setIsCustomTagline] = useState(false);
  const [customTagline, setCustomTagline] = useState("");
  const [convertingPhoto, setConvertingPhoto] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const photoInputRef = useRef(null);
  const frameCanvasRef = useRef(null);
  const addFormRef = useRef(null);
  const [highlightAdd, setHighlightAdd] = useState(false);
  const [editingDonation, setEditingDonation] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const editPhotoInputRef = useRef(null);
  const [lookupStatus, setLookupStatus] = useState("idle"); // "idle" | "checking" | "found" | "not_found"
  const lastCheckedPhoneRef = useRef("");
  const phoneEditedRef = useRef(false);

  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  const {
    data: profile,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["myProfile", user?.email],
    enabled: Boolean(user?.email),
    queryFn: async () => {
      const res = await axiosSecure.get(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}`,
      );
      return res?.data?.data || null;
    },
  });

  useEffect(() => {
    if (profile || user) {
      const initialPhone = profile?.phone || user?.phoneNumber || "";
      setFormData({
        displayName:
          profile?.displayName ||
          profile?.name ||
          user?.displayName ||
          user?.email?.split("@")[0] ||
          "",
        phone: initialPhone,
        bloodGroup: normalizeBloodGroup(profile?.bloodGroup) || "",
        sscBatch: profile?.sscBatch || "",
        presentAddress: profile?.presentAddress || "",
        permanentAddress: profile?.permanentAddress || "",
        showInBloodBank: profile?.showInBloodBank ?? true,
      });
      lastCheckedPhoneRef.current = profile?.phone || "";
      phoneEditedRef.current = Boolean(!profile?.phone && user?.phoneNumber);
      setLookupStatus("idle");
      setDonationForm({
        donationCount: profile?.donationCount ?? 0,
        lastDonationDate: profile?.lastDonationDate
          ? String(profile.lastDonationDate).split("T")[0]
          : "",
        donationReminderOptIn: profile?.donationReminderOptIn ?? true,
      });
    }
  }, [profile, user]);

  // Phone -> Blood Bank record lookup
  useEffect(() => {
    if (!phoneEditedRef.current) return;

    const trimmedPhone = formData.phone.trim();
    const digits = trimmedPhone.replace(/\D/g, "");

    if (digits.length < 11) {
      setLookupStatus("idle");
      return;
    }

    if (trimmedPhone === lastCheckedPhoneRef.current) return;

    const timer = setTimeout(async () => {
      setLookupStatus("checking");
      lastCheckedPhoneRef.current = trimmedPhone;
      try {
        const res = await axiosSecure.get(
          `${API_ENDPOINTS.BLOOD_GROUP}/lookup-phone`,
          { params: { phone: trimmedPhone } },
        );
        const matched = res?.data?.data;
        if (matched) {
          setFormData((prev) => ({
            ...prev,
            displayName: matched.Name?.trim() || prev.displayName,
            bloodGroup:
              normalizeBloodGroup(matched.Blood_Group) || prev.bloodGroup,
            sscBatch: matched.SSC_Batch?.trim() || prev.sscBatch,
            presentAddress:
              matched.Present_Address?.trim() ||
              matched.present_address?.trim() ||
              prev.presentAddress,
            permanentAddress:
              matched.Permanent_Address?.trim() ||
              matched.permanent_address?.trim() ||
              prev.permanentAddress,
          }));
          setLookupStatus("found");
        } else {
          setLookupStatus("not_found");
        }
      } catch (err) {
        console.error("Blood donor phone lookup error:", err);
        setLookupStatus("idle");
      }
    }, 450);

    return () => clearTimeout(timer);
  }, [formData.phone, axiosSecure]);

  // Close the edit sheet with Escape and lock background scroll while open
  useEffect(() => {
    if (!editingDonation) return undefined;
    const onKey = (e) => {
      if (e.key === "Escape") closeEditDonationModal();
    };
    document.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [Boolean(editingDonation)]);

  /* ------------------------------ Profile form ----------------------------- */

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    if (name === "phone") {
      phoneEditedRef.current = true;
    }
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user?.email) return;

    setSaving(true);
    try {
      await axiosSecure.put(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}`,
        {
          displayName: formData.displayName.trim(),
          name: formData.displayName.trim(),
          phone: formData.phone.trim(),
          bloodGroup: formData.bloodGroup,
          sscBatch: formData.sscBatch.trim(),
          presentAddress: formData.presentAddress.trim(),
          permanentAddress: formData.permanentAddress.trim(),
          showInBloodBank: formData.showInBloodBank,
        },
      );
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({
        icon: "success",
        title: t.profileSavedTitle,
        text: t.profileSavedText,
      });
    } catch (err) {
      console.error("Profile update error:", err);
      Swal.fire({
        icon: "error",
        title: t.profileErrTitle,
        text: err.response?.data?.message || t.profileErrText,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSaving(false);
    }
  };

  /* ----------------------------- Derived values ---------------------------- */

  const statusKey = STATUS_STYLES[profile?.profileStatus]
    ? profile.profileStatus
    : "incomplete";
  const statusStyle = STATUS_STYLES[statusKey];
  const statusText = t.status[statusKey];
  const StatusIcon = statusStyle.icon;

  const completenessFields = [
    formData.displayName,
    formData.phone,
    formData.bloodGroup,
    formData.sscBatch,
    formData.presentAddress,
    formData.permanentAddress,
  ];
  const completeDone = completenessFields.filter((v) =>
    String(v).trim(),
  ).length;
  const completePercent = Math.round(
    (completeDone / completenessFields.length) * 100,
  );

  const eligibility = getEligibilityInfo(profile?.lastDonationDate, locale);
  const totalDonations = profile?.donationCount ?? 0;

  const donationHistory = (
    Array.isArray(profile?.donationHistory) ? profile.donationHistory : []
  )
    .slice()
    .sort((a, b) => {
      const aSerial =
        typeof a.serialNumber === "number" ? a.serialNumber : -Infinity;
      const bSerial =
        typeof b.serialNumber === "number" ? b.serialNumber : -Infinity;
      if (bSerial !== aSerial) return bSerial - aSerial;
      return String(b.date || "").localeCompare(String(a.date || ""));
    });
  const unlistedDonations = Math.max(
    0,
    totalDonations - donationHistory.length,
  );

  /* ------------------------------ Tracker actions -------------------------- */

  const handleSaveDonationTracker = async (e) => {
    e.preventDefault();
    if (!user?.email) return;

    setSavingDonation(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          donationCount: Math.max(0, Number(donationForm.donationCount) || 0),
          lastDonationDate: donationForm.lastDonationDate || null,
          donationReminderOptIn: Boolean(donationForm.donationReminderOptIn),
        },
      );
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({
        icon: "success",
        title: t.settingsSavedTitle,
        text: t.settingsSavedText,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.settingsErrTitle,
        text: err.response?.data?.message || t.settingsErrText,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const setNewPhoto = async (file) => {
    if (!file) return;
    const isImage =
      file.type?.startsWith("image/") || /\.hei[cf]$/i.test(file.name || "");
    if (!isImage) return;

    let processedFile = file;
    if (/image\/hei[cf]/i.test(file.type || "") || /\.hei[cf]$/i.test(file.name || "")) {
      setConvertingPhoto(true);
      try {
        const heic2anyModule = await import("heic2any");
        const heic2any = heic2anyModule.default || heic2anyModule;
        const converted = await heic2any({
          blob: file,
          toType: "image/jpeg",
          quality: 0.85,
        });
        const convertedBlob = Array.isArray(converted) ? converted[0] : converted;
        const safeName = (file.name || "donation-photo.heic").replace(
          /\.hei[cf]$/i,
          ".jpg",
        );
        processedFile = new File([convertedBlob], safeName, {
          type: "image/jpeg",
        });
      } catch (err) {
        console.error("HEIC conversion error:", err);
        Swal.fire({
          icon: "error",
          title: t.addErrTitle,
          text: "Could not convert iPhone HEIC photo. Please try JPG or PNG.",
          confirmButtonColor: "#e11d48",
        });
        setConvertingPhoto(false);
        return;
      } finally {
        setConvertingPhoto(false);
      }
    }

    if (newDonationPhotoPreview) URL.revokeObjectURL(newDonationPhotoPreview);
    const previewUrl = URL.createObjectURL(processedFile);
    setNewDonationPhotoFile(processedFile);
    setNewDonationPhotoPreview(previewUrl);

    const img = await loadImageForFrame(previewUrl);
    setLoadedPhotoImg(img);
  };

  useEffect(() => {
    let active = true;
    loadImageForFrame(logo).then((img) => {
      if (active) setLoadedLogoImg(img);
    });
    return () => {
      active = false;
    };
  }, []);

  const resolvedFrameSerial = (() => {
    const parsed = Number(newDonationSerial);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
    return donationEntryMode === "new" ? totalDonations + 1 : "";
  })();

  const activeFrameTagline = isCustomTagline
    ? customTagline.trim() || DONATION_TAGLINES[0]
    : selectedTagline;

  useEffect(() => {
    if (!loadedPhotoImg || !frameCanvasRef.current) return;
    let cancelled = false;

    const draw = async () => {
      if (document.fonts?.ready) {
        await document.fonts.ready.catch(() => {});
      }
      if (cancelled || !frameCanvasRef.current) return;
      renderDonationFrame(frameCanvasRef.current, {
        photoImg: loadedPhotoImg,
        logoImg: loadedLogoImg,
        serialNumber: resolvedFrameSerial,
        dateISO: newDonationDate,
        bloodGroup: formData.bloodGroup || profile?.bloodGroup || "",
        tagline: activeFrameTagline,
        maxSide: 1280,
      });
    };

    draw();
    return () => {
      cancelled = true;
    };
  }, [
    loadedPhotoImg,
    loadedLogoImg,
    resolvedFrameSerial,
    newDonationDate,
    formData.bloodGroup,
    profile?.bloodGroup,
    activeFrameTagline,
  ]);

  const handleDownloadFramedPhoto = () => {
    const canvas = frameCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `rswa-blood-donation-${resolvedFrameSerial || "frame"}.jpg`;
    link.href = canvas.toDataURL("image/jpeg", 0.85);
    link.click();
  };

  const handlePhotoSelect = (e) => setNewPhoto(e.target.files?.[0]);

  const handlePhotoDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    setNewPhoto(e.dataTransfer.files?.[0]);
  };

  const clearSelectedPhoto = () => {
    setNewDonationPhotoFile(null);
    setLoadedPhotoImg(null);
    if (newDonationPhotoPreview) {
      URL.revokeObjectURL(newDonationPhotoPreview);
    }
    setNewDonationPhotoPreview("");
    if (photoInputRef.current) {
      photoInputRef.current.value = "";
    }
  };

  const handleLogNewDonation = async (e) => {
    e?.preventDefault();
    if (!user?.email || !newDonationDate) return;

    setSavingDonation(true);
    try {
      let photoUrl;
      if (newDonationPhotoFile) {
        setUploadingPhoto(true);
        let fileToUpload = newDonationPhotoFile;
        if (frameCanvasRef.current && loadedPhotoImg) {
          fileToUpload = await exportCanvasToJpegFile(
            frameCanvasRef.current,
            `rswa-blood-donation-${resolvedFrameSerial || "photo"}.jpg`,
            0.72,
          );
        }
        photoUrl = await uploadToImgBB(fileToUpload);
        setUploadingPhoto(false);
      }

      const isNew = donationEntryMode === "new";
      const parsedSerial = Number(newDonationSerial);
      const serialNumber =
        Number.isFinite(parsedSerial) && parsedSerial > 0
          ? parsedSerial
          : isNew
            ? totalDonations + 1
            : undefined;

      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        {
          newDonation: {
            serialNumber,
            date: newDonationDate,
            note: newDonationNote.trim() || undefined,
            photoUrl: photoUrl || undefined,
          },
          incrementCount: isNew,
          donationReminderOptIn: Boolean(donationForm.donationReminderOptIn),
        },
      );
      setNewDonationSerial("");
      setNewDonationNote("");
      clearSelectedPhoto();
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({
        icon: "success",
        title: isNew ? t.addedTitle : t.addedOlderTitle,
        text: isNew ? t.addedText : t.addedOlderText,
        timer: 4000,
      });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.addErrTitle,
        text: err.response?.data?.message || t.retry,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setUploadingPhoto(false);
      setSavingDonation(false);
    }
  };

  const handleRemoveHistoryItem = async (indexToRemove) => {
    if (!user?.email) return;

    const confirm = await Swal.fire({
      icon: "warning",
      title: t.removeTitle,
      text: t.removeText,
      showCancelButton: true,
      confirmButtonText: t.removeConfirm,
      cancelButtonText: t.cancel,
      confirmButtonColor: "#e11d48",
      reverseButtons: true,
    });
    if (!confirm.isConfirmed) return;

    const nextHistory = donationHistory.filter(
      (_, idx) => idx !== indexToRemove,
    );

    setSavingDonation(true);
    try {
      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        { donationHistory: nextHistory },
      );
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({ icon: "success", title: t.removedToast });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.removeErrTitle,
        text: err.response?.data?.message || t.retry,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSavingDonation(false);
    }
  };

  const openEditDonationModal = (item, idx) => {
    setEditingDonation({
      index: idx,
      serialNumber:
        typeof item.serialNumber === "number" ? String(item.serialNumber) : "",
      date: item.date ? String(item.date).split("T")[0] : "",
      note: item.note || "",
      photoUrl: item.photoUrl || "",
      photoFile: null,
      photoPreview: item.photoUrl || "",
    });
  };

  function closeEditDonationModal() {
    setEditingDonation((prev) => {
      if (prev?.photoFile && prev?.photoPreview) {
        URL.revokeObjectURL(prev.photoPreview);
      }
      return null;
    });
  }

  const handleEditPhotoSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditingDonation((prev) => {
      if (!prev) return prev;
      if (prev.photoFile && prev.photoPreview) {
        URL.revokeObjectURL(prev.photoPreview);
      }
      return {
        ...prev,
        photoFile: file,
        photoPreview: URL.createObjectURL(file),
      };
    });
  };

  const handleSaveEditedDonation = async (e) => {
    e.preventDefault();
    if (!user?.email || !editingDonation || !editingDonation.date) return;

    setSavingEdit(true);
    try {
      let finalPhotoUrl = editingDonation.photoUrl || undefined;
      if (editingDonation.photoFile) {
        finalPhotoUrl = await uploadToImgBB(editingDonation.photoFile);
      }

      const parsedSerial = Number(editingDonation.serialNumber);
      const updatedEntry = {
        serialNumber:
          Number.isFinite(parsedSerial) && parsedSerial > 0
            ? parsedSerial
            : undefined,
        date: editingDonation.date,
        note: editingDonation.note.trim() || undefined,
        photoUrl: finalPhotoUrl,
      };

      const nextHistory = donationHistory.map((item, idx) =>
        idx === editingDonation.index ? updatedEntry : item,
      );

      await axiosSecure.patch(
        `${API_ENDPOINTS.USERS}/${user.email.toLowerCase()}/donation`,
        { donationHistory: nextHistory },
      );
      closeEditDonationModal();
      await refetch();
      setIsEditingProfile(false);
      Toast.fire({ icon: "success", title: t.updatedToast });
    } catch (err) {
      Swal.fire({
        icon: "error",
        title: t.updateErrTitle,
        text: err.response?.data?.message || t.retry,
        confirmButtonColor: "#e11d48",
      });
    } finally {
      setSavingEdit(false);
    }
  };

  const scrollToAddForm = () => {
    addFormRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    setHighlightAdd(true);
    setTimeout(() => setHighlightAdd(false), 1600);
  };

  /* -------------------------------- Loading -------------------------------- */

  if (isLoading) {
    return (
      <div className="mx-auto max-w-3xl space-y-4" aria-busy="true">
        <div className="h-11 w-64 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-36 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-64 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
        <div className="h-48 animate-pulse rounded-3xl bg-slate-200 dark:bg-slate-800" />
      </div>
    );
  }

  const cardClasses =
    "rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm dark:border-slate-800 dark:!bg-slate-900 sm:rounded-3xl sm:p-7";

  const isNewMode = donationEntryMode === "new";

  /* --------------------------------- Render -------------------------------- */

  return (
    <div className="mx-auto max-w-3xl space-y-3.5 sm:space-y-5">
      {/* Tab switcher + language toggle */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Profile sections"
          className="flex w-full rounded-2xl bg-slate-100 p-1 dark:bg-slate-800 sm:inline-flex sm:w-auto"
        >
          {[
            { id: "profile", label: t.tabProfile, icon: User },
            { id: "donation", label: t.tabTracker, icon: HeartHandshake },
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={activeTab === id}
              onClick={() => setActiveTab(id)}
              className={`inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 active:scale-[0.97] ${
                activeTab === id
                  ? "bg-white text-rose-700 shadow-sm dark:!bg-slate-900 dark:text-rose-300"
                  : "text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* ============================ PROFILE TAB ============================ */}
      {activeTab === "profile" && (
        <ProfileTabContent
          t={t}
          lang={lang}
          nf={nf}
          user={user}
          formData={formData}
          setFormData={setFormData}
          cardClasses={cardClasses}
          completeDone={completeDone}
          completenessCount={completenessFields.length}
          completePercent={completePercent}
          isEditingProfile={isEditingProfile}
          setIsEditingProfile={setIsEditingProfile}
          setActiveTab={setActiveTab}
          handleChange={handleChange}
          handleSubmit={handleSubmit}
          lookupStatus={lookupStatus}
          saving={saving}
        />
      )}

      {/* =========================== DONATION TAB =========================== */}
      {activeTab === "donation" && (
        <div className="space-y-3.5 sm:space-y-5">
          <DonationHeroCard
            t={t}
            nf={nf}
            cardClasses={cardClasses}
            eligibility={eligibility}
            totalDonations={totalDonations}
            scrollToAddForm={scrollToAddForm}
          />

          <AddDonationCard
            t={t}
            lang={lang}
            nf={nf}
            cardClasses={cardClasses}
            addFormRef={addFormRef}
            isNewMode={isNewMode}
            highlightAdd={highlightAdd}
            setDonationEntryMode={setDonationEntryMode}
            handleLogNewDonation={handleLogNewDonation}
            newDonationDate={newDonationDate}
            setNewDonationDate={setNewDonationDate}
            newDonationSerial={newDonationSerial}
            setNewDonationSerial={setNewDonationSerial}
            totalDonations={totalDonations}
            newDonationNote={newDonationNote}
            setNewDonationNote={setNewDonationNote}
            photoInputRef={photoInputRef}
            handlePhotoSelect={handlePhotoSelect}
            newDonationPhotoPreview={newDonationPhotoPreview}
            frameCanvasRef={frameCanvasRef}
            handleDownloadFramedPhoto={handleDownloadFramedPhoto}
            clearSelectedPhoto={clearSelectedPhoto}
            isCustomTagline={isCustomTagline}
            setIsCustomTagline={setIsCustomTagline}
            selectedTagline={selectedTagline}
            setSelectedTagline={setSelectedTagline}
            customTagline={customTagline}
            setCustomTagline={setCustomTagline}
            convertingPhoto={convertingPhoto}
            dragOver={dragOver}
            setDragOver={setDragOver}
            handlePhotoDrop={handlePhotoDrop}
            savingDonation={savingDonation}
            uploadingPhoto={uploadingPhoto}
          />

          <DonationHistoryCard
            t={t}
            nf={nf}
            cardClasses={cardClasses}
            donationHistory={donationHistory}
            unlistedDonations={unlistedDonations}
            totalDonations={totalDonations}
            fmtDate={fmtDate}
            openEditDonationModal={openEditDonationModal}
            handleRemoveHistoryItem={handleRemoveHistoryItem}
            scrollToAddForm={scrollToAddForm}
          />

          <DonationSettingsCard
            t={t}
            cardClasses={cardClasses}
            showTrackerSettings={showTrackerSettings}
            setShowTrackerSettings={setShowTrackerSettings}
            donationForm={donationForm}
            setDonationForm={setDonationForm}
            handleSaveDonationTracker={handleSaveDonationTracker}
            savingDonation={savingDonation}
          />
        </div>
      )}

      {/* ====================== EDIT DONATION (bottom sheet) ===================== */}
      <EditDonationModal
        t={t}
        editingDonation={editingDonation}
        setEditingDonation={setEditingDonation}
        closeEditDonationModal={closeEditDonationModal}
        handleSaveEditedDonation={handleSaveEditedDonation}
        editPhotoInputRef={editPhotoInputRef}
        handleEditPhotoSelect={handleEditPhotoSelect}
        savingEdit={savingEdit}
      />
    </div>
  );
};

export default ProfilePage;
