import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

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

export const exportMarathonRegistrationsPdf = async ({
  rows,
  genderFilter,
  categoryFilter,
  statusFilter,
  debouncedSearch,
  logoUrl,
}) => {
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
    const logoDataUrl = await loadAndCropLogo(logoUrl);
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
};
