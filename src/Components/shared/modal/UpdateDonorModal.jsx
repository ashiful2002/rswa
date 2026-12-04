/* eslint-disable react/prop-types */
import { useState, useEffect } from "react";
import {
  X,
  User,
  Droplet,
  Phone,
  MapPin,
  Home,
  GraduationCap,
} from "lucide-react";
import Swal from "sweetalert2";
import { InputField, SelectField } from "../FormFields";

const BLOOD_GROUP_OPTIONS = [
  "A(+)ve",
  "A(-)ve",
  "B(+)ve",
  "B(-)ve",
  "O(+)ve",
  "O(-)ve",
  "AB(+)ve",
  "AB(-)ve",
];

const UpdateDonorModal = ({ isOpen, onClose, donor, onUpdate }) => {
  const [formData, setFormData] = useState({
    Name: "",
    Blood_Group: "",
    Phone_Number: "",
    Present_Address: "",
    Permanent_Address: "",
    SSC_Batch: "",
  });

  useEffect(() => {
    if (donor) {
      setFormData({
        ...donor,
        Name: donor.Name || "",
        Blood_Group: donor.Blood_Group || "",
        Phone_Number: donor.Phone_Number || "",
        Present_Address: donor.Present_Address || "",
        Permanent_Address: donor.Permanent_Address || "",
        SSC_Batch: donor.SSC_Batch || "",
      });
    }
  }, [donor]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const hasChanges = [
      "Name",
      "Blood_Group",
      "Phone_Number",
      "Present_Address",
      "Permanent_Address",
      "SSC_Batch",
    ].some((key) => (formData[key] || "") !== (donor?.[key] || ""));

    if (!hasChanges) {
      Swal.fire({
        icon: "info",
        title: "No Changes Detected",
        text: "Modify at least one field before saving.",
        timer: 1800,
        showConfirmButton: false,
      });
      return;
    }
    onUpdate(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="backdrop-blur-xs fixed inset-0 bg-slate-900/60"
      />

      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-slate-200/70 bg-card p-6 shadow-2xl dark:border-slate-800/70 dark:!bg-slate-900 sm:p-7">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-200/60 pb-4 dark:border-slate-800/60">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-400">
              <Droplet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white sm:text-lg">
                Update Donor Record
              </h2>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Edit donor contact, blood group, or batch details
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-slate-800 dark:hover:text-slate-200"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <InputField
            id="donor-name"
            name="Name"
            label="Full Name"
            value={formData.Name}
            onChange={handleChange}
            placeholder="Donor full name"
            icon={User}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <SelectField
              id="donor-blood-group"
              name="Blood_Group"
              label="Blood Group"
              value={formData.Blood_Group}
              onChange={handleChange}
              options={
                BLOOD_GROUP_OPTIONS.includes(formData.Blood_Group) ||
                !formData.Blood_Group
                  ? BLOOD_GROUP_OPTIONS
                  : [formData.Blood_Group, ...BLOOD_GROUP_OPTIONS]
              }
              placeholder="Select Group"
              icon={Droplet}
              required
            />

            <InputField
              id="donor-ssc-batch"
              name="SSC_Batch"
              label="SSC Batch"
              value={formData.SSC_Batch}
              onChange={handleChange}
              placeholder="e.g. 2019"
              icon={GraduationCap}
            />
          </div>

          <InputField
            id="donor-phone"
            name="Phone_Number"
            type="tel"
            label="Phone Number"
            value={formData.Phone_Number}
            onChange={handleChange}
            placeholder="017XXXXXXXX"
            icon={Phone}
            required
          />

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <InputField
              id="donor-present-address"
              name="Present_Address"
              label="Present Address"
              value={formData.Present_Address}
              onChange={handleChange}
              placeholder="Present address"
              icon={MapPin}
            />

            <InputField
              id="donor-permanent-address"
              name="Permanent_Address"
              label="Permanent Address"
              value={formData.Permanent_Address}
              onChange={handleChange}
              placeholder="Permanent address"
              icon={Home}
            />
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-200/60 pt-4 dark:border-slate-800/60">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 px-4 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700/80 dark:bg-slate-800/60 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-xl bg-emerald-600 px-5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default UpdateDonorModal;
