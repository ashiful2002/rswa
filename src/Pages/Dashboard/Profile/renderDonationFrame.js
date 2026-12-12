export const DONATION_TAGLINES = [
  "রক্তদান জীবন দান",
  "স্বেচ্ছায় রক্ত দিন, জীবন বাঁচান",
  "একটি রক্তদানে বাঁচুক প্রাণ",
];

const BANGLA_DIGITS = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];

export const toBanglaDigits = (value) =>
  String(value ?? "").replace(/\d/g, (d) => BANGLA_DIGITS[Number(d)] ?? d);

export const formatEnglishDate = (isoDate) => {
  if (!isoDate) return "";
  const parsed = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return isoDate;
  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export const loadImageForFrame = (src) =>
  new Promise((resolve) => {
    if (!src) {
      resolve(null);
      return;
    }
    const img = new Image();
    if (/^https?:\/\//i.test(src)) {
      img.crossOrigin = "anonymous";
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const drawRoundedRectPath = (ctx, x, y, w, h, r) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
};

const formatBloodGroupShort = (raw) => {
  if (!raw) return "";
  return String(raw)
    .replace(/\(([+-])\)ve/i, "$1")
    .trim();
};

const drawBloodDrop = (ctx, cx, topY, height, bloodGroupLabel = "") => {
  const w = height * 0.78;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, topY);
  ctx.bezierCurveTo(
    cx + w * 0.12,
    topY + height * 0.25,
    cx + w * 0.56,
    topY + height * 0.45,
    cx + w * 0.5,
    topY + height * 0.68,
  );
  ctx.arc(cx, topY + height * 0.68, w * 0.5, 0, Math.PI, false);
  ctx.bezierCurveTo(
    cx - w * 0.56,
    topY + height * 0.45,
    cx - w * 0.12,
    topY + height * 0.25,
    cx,
    topY,
  );
  ctx.closePath();

  const grad = ctx.createLinearGradient(cx - w * 0.3, topY, cx + w * 0.3, topY + height);
  grad.addColorStop(0, "#ef4444");
  grad.addColorStop(0.55, "#dc2626");
  grad.addColorStop(1, "#991b1b");
  ctx.fillStyle = grad;
  ctx.shadowColor = "rgba(0, 0, 0, 0.35)";
  ctx.shadowBlur = height * 0.18;
  ctx.fill();

  // Subtle highlight
  ctx.shadowBlur = 0;
  ctx.beginPath();
  ctx.ellipse(
    cx - w * 0.16,
    topY + height * 0.46,
    w * 0.07,
    height * 0.1,
    -0.3,
    0,
    Math.PI * 2,
  );
  ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
  ctx.fill();

  if (bloodGroupLabel) {
    const family = "'Poppins', 'Segoe UI', sans-serif";
    const maxTextW = w * 0.74;
    const maxSize = Math.max(10, Math.round(height * 0.34));
    const minSize = 8;
    const fontSize = fitFontSize(
      ctx,
      bloodGroupLabel,
      maxSize,
      minSize,
      maxTextW,
      "800",
      family,
    );
    ctx.font = `800 ${fontSize}px ${family}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0, 0, 0, 0.4)";
    ctx.shadowBlur = 2;
    ctx.fillStyle = "#ffffff";
    ctx.fillText(bloodGroupLabel, cx, topY + height * 0.69);
  }
  ctx.restore();
};

const fitFontSize = (ctx, text, maxSize, minSize, maxWidth, weight, family) => {
  let size = maxSize;
  ctx.font = `${weight} ${size}px ${family}`;
  while (ctx.measureText(text).width > maxWidth && size > minSize) {
    size -= 1;
    ctx.font = `${weight} ${size}px ${family}`;
  }
  return size;
};

/**
 * Renders the Blood Donation Photo Frame onto a canvas while preserving the
 * photo's exact original aspect ratio (no cropping).
 */
export const renderDonationFrame = (
  canvas,
  {
    photoImg,
    logoImg,
    serialNumber,
    dateISO,
    bloodGroup = "",
    tagline = DONATION_TAGLINES[0],
    maxSide = 1280,
  },
) => {
  if (!canvas || !photoImg) return null;

  const srcW = photoImg.naturalWidth || photoImg.width || 1080;
  const srcH = photoImg.naturalHeight || photoImg.height || 1080;
  const scale = Math.min(1, maxSide / Math.max(srcW, srcH));
  const width = Math.max(1, Math.round(srcW * scale));
  const height = Math.max(1, Math.round(srcH * scale));

  canvas.width = width;
  canvas.height = height;

  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const minDim = Math.min(width, height);
  const fontFamily = "'Hind Siliguri', 'Poppins', 'Segoe UI', sans-serif";

  // 1. Draw photo (exact aspect ratio, zero cropping)
  ctx.clearRect(0, 0, width, height);
  ctx.drawImage(photoImg, 0, 0, width, height);

  // 2. Smooth dark emerald-green gradient across bottom ~26%
  const gradTop = Math.round(height * 0.7);
  const bottomGrad = ctx.createLinearGradient(0, gradTop, 0, height);
  bottomGrad.addColorStop(0, "rgba(4, 47, 36, 0)");
  bottomGrad.addColorStop(0.42, "rgba(6, 78, 59, 0.72)");
  bottomGrad.addColorStop(1, "rgba(4, 47, 36, 0.94)");
  ctx.fillStyle = bottomGrad;
  ctx.fillRect(0, gradTop, width, height - gradTop);

  // 3. Outer emerald border + subtle crimson-red inner accent line
  const outerInset = Math.max(6, Math.round(minDim * 0.016));
  const outerStroke = Math.max(3, Math.round(minDim * 0.008));
  const outerRadius = Math.max(10, Math.round(minDim * 0.025));

  ctx.save();
  drawRoundedRectPath(
    ctx,
    outerInset,
    outerInset,
    width - outerInset * 2,
    height - outerInset * 2,
    outerRadius,
  );
  ctx.lineWidth = outerStroke;
  ctx.strokeStyle = "#059669";
  ctx.stroke();

  const innerInset = outerInset + outerStroke * 1.15;
  const innerStroke = Math.max(1.5, Math.round(minDim * 0.003));
  drawRoundedRectPath(
    ctx,
    innerInset,
    innerInset,
    width - innerInset * 2,
    height - innerInset * 2,
    Math.max(6, outerRadius - outerStroke),
  );
  ctx.lineWidth = innerStroke;
  ctx.strokeStyle = "rgba(185, 28, 28, 0.85)";
  ctx.stroke();
  ctx.restore();

  // 4. Top-left split pill: "{serial} তম রক্তদান | Dec 5, 2026"
  const pillX = innerInset + Math.round(minDim * 0.032);
  const pillY = innerInset + Math.round(minDim * 0.032);
  const pillH = Math.max(26, Math.round(minDim * 0.068));
  const pillFontSize = Math.max(11, Math.round(pillH * 0.44));
  const padX = Math.round(pillH * 0.42);

  const countText = serialNumber
    ? `${toBanglaDigits(serialNumber)} তম রক্তদান`
    : "রক্তদান";
  const dateText = formatEnglishDate(dateISO) || "";

  ctx.save();
  ctx.font = `700 ${pillFontSize}px ${fontFamily}`;
  const leftTextW = ctx.measureText(countText).width;
  const leftW = leftTextW + padX * 2;

  ctx.font = `600 ${pillFontSize}px ${fontFamily}`;
  const rightTextW = dateText ? ctx.measureText(dateText).width : 0;
  const rightW = dateText ? rightTextW + padX * 2 : 0;
  const totalPillW = leftW + rightW;

  // Clip full pill shape
  ctx.shadowColor = "rgba(15, 23, 42, 0.22)";
  ctx.shadowBlur = Math.round(minDim * 0.018);
  ctx.shadowOffsetY = Math.round(minDim * 0.005);
  drawRoundedRectPath(ctx, pillX, pillY, totalPillW, pillH, pillH / 2);
  ctx.fillStyle = "#be123c";
  ctx.fill();

  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.save();
  drawRoundedRectPath(ctx, pillX, pillY, totalPillW, pillH, pillH / 2);
  ctx.clip();

  // Left crimson half
  ctx.fillStyle = "#be123c";
  ctx.fillRect(pillX, pillY, leftW, pillH);

  // Right dark emerald half
  if (rightW > 0) {
    ctx.fillStyle = "#065f46";
    ctx.fillRect(pillX + leftW, pillY, rightW, pillH);
  }
  ctx.restore();

  // Pill text
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.textAlign = "center";
  ctx.font = `700 ${pillFontSize}px ${fontFamily}`;
  ctx.fillText(countText, pillX + leftW / 2, pillY + pillH / 2 + 1);

  if (rightW > 0) {
    ctx.font = `600 ${pillFontSize}px ${fontFamily}`;
    ctx.fillText(dateText, pillX + leftW + rightW / 2, pillY + pillH / 2 + 1);
  }
  ctx.restore();

  // 5. Top-right RSWA logo inside clean rounded white badge
  if (logoImg) {
    const badgeSize = Math.max(40, Math.round(minDim * 0.13));
    const badgeX = width - innerInset - Math.round(minDim * 0.032) - badgeSize;
    const badgeY = pillY;
    const badgeR = Math.round(badgeSize * 0.16);
    const logoPad = Math.round(badgeSize * 0.12);

    ctx.save();
    ctx.shadowColor = "rgba(15, 23, 42, 0.2)";
    ctx.shadowBlur = Math.round(minDim * 0.02);
    ctx.shadowOffsetY = Math.round(minDim * 0.006);
    drawRoundedRectPath(ctx, badgeX, badgeY, badgeSize, badgeSize, badgeR);
    ctx.fillStyle = "#ffffff";
    ctx.fill();

    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.lineWidth = Math.max(1, Math.round(minDim * 0.002));
    ctx.strokeStyle = "rgba(226, 232, 240, 0.9)";
    ctx.stroke();

    const innerSize = badgeSize - logoPad * 2;
    const imgAspect =
      (logoImg.naturalWidth || 1) / (logoImg.naturalHeight || 1);
    let drawW = innerSize;
    let drawH = innerSize;
    if (imgAspect > 1) {
      drawH = innerSize / imgAspect;
    } else {
      drawW = innerSize * imgAspect;
    }
    ctx.drawImage(
      logoImg,
      badgeX + (badgeSize - drawW) / 2,
      badgeY + (badgeSize - drawH) / 2,
      drawW,
      drawH,
    );
    ctx.restore();
  }

  // 6. Bottom blood drop + Bangla tagline + subtle secondary caption
  const primaryText = (tagline || DONATION_TAGLINES[0]).trim();
  const secondaryText =
    primaryText === "স্বেচ্ছায় রক্ত দিন, জীবন বাঁচান"
      ? "রোমারী স্টুডেন্টস ওয়েলফেয়ার অ্যাসোসিয়েশন (RSWA)"
      : "স্বেচ্ছায় রক্ত দিন, জীবন বাঁচান";

  const bloodLabel = formatBloodGroupShort(bloodGroup);
  const maxTextW = width - innerInset * 2 - Math.round(minDim * 0.08);
  const mainMaxFont = Math.max(18, Math.round(minDim * 0.068));
  const mainMinFont = Math.max(12, Math.round(minDim * 0.032));
  const subFontSize = Math.max(11, Math.round(minDim * 0.03));
  const dropH = Math.max(
    bloodLabel ? 30 : 20,
    Math.round(minDim * (bloodLabel ? 0.098 : 0.072)),
  );

  const bottomMargin = innerInset + Math.round(minDim * 0.042);
  const subY = height - bottomMargin;
  const mainSize = fitFontSize(
    ctx,
    primaryText,
    mainMaxFont,
    mainMinFont,
    maxTextW,
    "700",
    fontFamily,
  );
  const mainY = subY - subFontSize * 1.45;
  const dropTopY = mainY - mainSize * 1.1 - dropH;

  drawBloodDrop(ctx, width / 2, dropTopY, dropH, bloodLabel);

  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "bottom";
  ctx.shadowColor = "rgba(0, 0, 0, 0.5)";
  ctx.shadowBlur = Math.round(minDim * 0.015);

  ctx.font = `700 ${mainSize}px ${fontFamily}`;
  ctx.fillStyle = "#ffffff";
  ctx.fillText(primaryText, width / 2, mainY);

  const actualSubSize = fitFontSize(
    ctx,
    secondaryText,
    subFontSize,
    10,
    maxTextW,
    "500",
    fontFamily,
  );
  ctx.font = `500 ${actualSubSize}px ${fontFamily}`;
  ctx.fillStyle = "rgba(241, 245, 249, 0.92)";
  ctx.fillText(secondaryText, width / 2, subY);
  ctx.restore();

  return { width, height };
};

/**
 * Exports the framed canvas to a compressed JPEG File for ImgBB / download.
 * Default quality (0.72) & maxSide (1280) keeps ImgBB uploads compact.
 */
export const exportCanvasToJpegFile = (
  canvas,
  filename = "rswa-blood-donation.jpg",
  quality = 0.72,
) =>
  new Promise((resolve, reject) => {
    if (!canvas) {
      reject(new Error("Canvas not available."));
      return;
    }
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error("Failed to export framed image."));
          return;
        }
        resolve(new File([blob], filename, { type: "image/jpeg" }));
      },
      "image/jpeg",
      quality,
    );
  });
