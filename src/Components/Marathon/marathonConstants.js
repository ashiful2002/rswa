export const BLOOD_GROUP_OPTIONS = [
  "A(+)ve",
  "A(-)ve",
  "B(+)ve",
  "B(-)ve",
  "O(+)ve",
  "O(-)ve",
  "AB(+)ve",
  "AB(-)ve",
];

export const normalizeBloodGroup = (raw) => {
  if (!raw) return "";
  const compact = String(raw)
    .replace(/[()\sve]/gi, "")
    .toLowerCase();
  return (
    BLOOD_GROUP_OPTIONS.find(
      (opt) => opt.replace(/[()\sve]/gi, "").toLowerCase() === compact,
    ) || raw
  );
};

export const CATEGORIES = [
  {
    id: "Student",
    label: "Student",
    subtitle: "School, College & University students",
  },
  {
    id: "Advisor RSWA",
    label: "Advisor RSWA",
    subtitle: "RSWA Advisors & Alumni",
  },
  {
    id: "General People",
    label: "General People",
    subtitle: "Open community runners",
  },
];

export const PAYMENT_METHODS = ["bKash", "Nagad"];

export const T_SHIRT_SIZES = ["S", "M", "L", "XL", "2XL", "3XL", "4XL"];
