import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, "../dist");
const SITE_URL = "https://rswaa.vercel.app";
const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.png`;
const API_BASE = (
  process.env.VITE_API_URL ||
  process.env.VITE_BASE_URL ||
  "https://rswa-backend.vercel.app/api/v1"
).replace(/\/+$/, "");

const ROUTES = [
  {
    route: "/",
    title: "RSWA | Rowmari Students Welfare Association & Blood Bank",
    h1: "RSWA — Rowmari Students Welfare Association",
    description:
      "RSWA (Rowmari Students Welfare Association) — Official portal for Rowmari Blood Bank (RSWA Blood Bank), Rowmari emergency numbers, student awards, and social welfare projects in Kurigram, Bangladesh since 2009.",
    keywords:
      "RSWA, rswa, Rowmari Students Welfare Association, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari emergency numbers, RSWA student award, Rowmari, Kurigram, Bangladesh, রৌমারী, রৌমারী ব্লাড ব্যাংক, রৌমারী স্টুডেন্টস ওয়েলফেয়ার অ্যাসোসিয়েশন",
    schemaType: "WebPage",
    breadcrumbName: "Home",
    priority: "1.0",
    changefreq: "daily",
    links: [
      { href: "/blood", label: "RSWA Virtual Blood Bank (Rowmari Blood Bank)" },
      { href: "/numbers", label: "Rowmari Emergency Numbers & Bus Schedules" },
      { href: "/projects", label: "RSWA Completed Projects & Impact" },
      { href: "/student-award", label: "RSWA Student Award (কৃতি শিক্ষার্থী সংবর্ধনা)" },
      { href: "/add-bg", label: "Register as a Blood Donor" },
      { href: "/about", label: "About RSWA" },
    ],
  },
  {
    route: "/blood",
    title: "RSWA Blood Bank | Rowmari Virtual Blood Bank & Donor Directory",
    h1: "RSWA Virtual Blood Bank — Rowmari Blood Bank",
    description:
      "Search and contact verified blood donors in Rowmari through RSWA Virtual Blood Bank (Rowmari Blood Bank). Find A+, A-, B+, B-, O+, O-, AB+, AB- donors in Rowmari, Kurigram.",
    keywords:
      "RSWA, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari Blood Donor, Emergency Blood Donor Rowmari, Kurigram Blood Bank, রৌমারী ব্লাড ব্যাংক",
    schemaType: "MedicalWebPage",
    breadcrumbName: "Blood Bank",
    priority: "0.95",
    changefreq: "daily",
    links: [
      { href: "/add-bg", label: "Register as a Blood Donor in Rowmari" },
      { href: "/numbers", label: "Rowmari Hospital & Emergency Numbers" },
      { href: "/", label: "RSWA Home" },
    ],
  },
  {
    route: "/numbers",
    title: "Rowmari Emergency Numbers & Bus Schedules | RSWA",
    h1: "Rowmari Emergency Numbers & Bus Schedules",
    description:
      "Find essential Rowmari emergency contact numbers (Hospital, Police, Ambulance, Fire Service) and Rowmari bus schedules (Rifat, Poly, Siam Paribahan) provided by RSWA.",
    keywords:
      "Rowmari emergency numbers, Rowmari hospital phone number, Rowmari police station contact, Rowmari bus counter number, RSWA emergency contacts",
    schemaType: "WebPage",
    breadcrumbName: "Emergency Numbers",
    priority: "0.9",
    changefreq: "weekly",
    links: [
      { href: "/blood", label: "RSWA Virtual Blood Bank" },
      { href: "/", label: "RSWA Home" },
    ],
  },
  {
    route: "/projects",
    title: "RSWA Projects & Initiatives | Rowmari Students Welfare Association",
    h1: "RSWA Projects & Community Initiatives",
    description:
      "Explore RSWA's completed educational, health, relief, cultural, and environmental projects in Rowmari, Kurigram.",
    keywords:
      "RSWA projects, Rowmari Students Welfare Association initiatives, Rowmari social welfare, RSWA impact",
    schemaType: "CollectionPage",
    breadcrumbName: "Projects",
    priority: "0.85",
    changefreq: "weekly",
    links: [
      { href: "/blood", label: "RSWA Blood Bank" },
      { href: "/about", label: "About RSWA" },
    ],
  },
  {
    route: "/student-award",
    title: "RSWA Student Award (কৃতি শিক্ষার্থী সংবর্ধনা) | RSWA",
    h1: "RSWA Student Award — কৃতি শিক্ষার্থী সংবর্ধনা",
    description:
      "Apply for RSWA Student Award (কৃতি শিক্ষার্থী সংবর্ধনা) for Public University Admission, HSC, and SSC GPA-5 achievers from Rowmari Upazila.",
    keywords:
      "RSWA Student Award, কৃতি শিক্ষার্থী সংবর্ধনা, Rowmari student award, RSWA scholarship, Rowmari GPA 5",
    schemaType: "WebPage",
    breadcrumbName: "Student Award",
    priority: "0.85",
    changefreq: "weekly",
    links: [
      { href: "/student-award/forms/admission", label: "Public University Admission Award Form" },
      { href: "/student-award/forms/hsc", label: "HSC GPA-5 Award Form" },
      { href: "/student-award/forms/ssc", label: "SSC GPA-5 Award Form" },
    ],
  },
  {
    route: "/add-bg",
    title: "Register as a Blood Donor | RSWA Blood Bank",
    h1: "Register as a Blood Donor — RSWA Blood Bank",
    description:
      "Join the RSWA Virtual Blood Bank (Rowmari Blood Bank) by registering your blood group and contact details to help save lives in Rowmari.",
    keywords:
      "register blood donor Rowmari, add blood group RSWA, rswa blood bank registration, rowmari blood donor",
    schemaType: "WebPage",
    breadcrumbName: "Register Blood Donor",
    priority: "0.8",
    changefreq: "monthly",
    links: [
      { href: "/blood", label: "Find Blood Donors in Rowmari" },
      { href: "/", label: "RSWA Home" },
    ],
  },
  {
    route: "/about",
    title: "About RSWA | Rowmari Students Welfare Association",
    h1: "About Rowmari Students Welfare Association (RSWA)",
    description:
      "Learn about the history, mission, and constitution of Rowmari Students Welfare Association (RSWA), established in 2009.",
    keywords:
      "About RSWA, Rowmari Students Welfare Association history, RSWA constitution, Rowmari student organization",
    schemaType: "AboutPage",
    breadcrumbName: "About",
    priority: "0.7",
    changefreq: "monthly",
    links: [
      { href: "/projects", label: "RSWA Projects" },
      { href: "/blood", label: "RSWA Blood Bank" },
    ],
  },
  {
    route: "/blog",
    title: "RSWA Blog & News | Rowmari Students Welfare Association",
    h1: "RSWA Blog, News & Stories",
    description:
      "Read latest news, community stories, and social welfare updates from Rowmari Students Welfare Association (RSWA).",
    keywords:
      "RSWA blog, RSWA news, Rowmari Students Welfare Association updates, Rowmari community news",
    schemaType: "Blog",
    breadcrumbName: "Blog",
    priority: "0.7",
    changefreq: "weekly",
    links: [
      { href: "/projects", label: "RSWA Projects" },
      { href: "/blood", label: "RSWA Blood Bank" },
    ],
  },
];

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const replaceMetaTag = (html, pattern, replacement) =>
  pattern.test(html) ? html.replace(pattern, replacement) : html;

const buildSemanticFallback = (item) => {
  const navLinks = (item.links || [])
    .map((l) => `<li><a href="${escapeHtml(l.href)}">${escapeHtml(l.label)}</a></li>`)
    .join("");
  return `<main style="position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0"><h1>${escapeHtml(item.h1 || item.title)}</h1><p>${escapeHtml(item.description)}</p>${navLinks ? `<nav aria-label="Quick Links"><ul>${navLinks}</ul></nav>` : ""}</main>`;
};

const fetchProjectSlugs = async () => {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 4000);
  try {
    const res = await fetch(`${API_BASE}/projects?limit=100`, {
      signal: controller.signal,
    });
    if (!res.ok) return [];
    const json = await res.json();
    const list = Array.isArray(json?.data) ? json.data : [];
    return list
      .filter((p) => p?.slug)
      .map((p) => ({
        route: `/projects/${p.slug}`,
        title: `${p.title} | RSWA Projects`,
        h1: p.title,
        description:
          p.summary ||
          `${p.title} — Social welfare project by Rowmari Students Welfare Association (RSWA).`,
        keywords: `RSWA, ${p.category || "Project"}, ${p.title}, Rowmari Students Welfare Association`,
        ogImage: p.thumbnail || DEFAULT_OG_IMAGE,
        schemaType: "Article",
        breadcrumbName: p.title,
        priority: "0.75",
        changefreq: "monthly",
        links: [
          { href: "/projects", label: "All RSWA Projects" },
          { href: "/blood", label: "RSWA Blood Bank" },
        ],
      }));
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
};

const renderRouteHtml = (baseHtml, item) => {
  const url = `${SITE_URL}${item.route === "/" ? "/" : item.route}`;
  const safeTitle = escapeHtml(item.title);
  const safeDesc = escapeHtml(item.description);
  const safeKeywords = escapeHtml(item.keywords);
  const safeImage = escapeHtml(item.ogImage || DEFAULT_OG_IMAGE);

  let html = baseHtml;
  html = replaceMetaTag(html, /<title>[\s\S]*?<\/title>/, `<title>${safeTitle}</title>`);
  html = replaceMetaTag(
    html,
    /<meta\s+name="title"\s+content="[^"]*"\s*\/>/,
    `<meta name="title" content="${safeTitle}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
    `<meta name="description" content="${safeDesc}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+name="keywords"\s+content="[^"]*"\s*\/>/,
    `<meta name="keywords" content="${safeKeywords}" />`,
  );
  html = replaceMetaTag(
    html,
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${url}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${url}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${safeTitle}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:description" content="${safeDesc}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+property="og:image"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:image" content="${safeImage}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+name="twitter:url"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:url" content="${url}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:title" content="${safeTitle}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:description" content="${safeDesc}" />`,
  );
  html = replaceMetaTag(
    html,
    /<meta\s+name="twitter:image"\s+content="[^"]*"\s*\/>/,
    `<meta name="twitter:image" content="${safeImage}" />`,
  );

  // Inject route-specific JSON-LD (skip duplicate BreadcrumbList on home)
  if (item.route !== "/") {
    const routeJsonLd = {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": item.schemaType,
          "@id": `${url}#webpage`,
          url,
          name: item.title,
          description: item.description,
          isPartOf: { "@id": `${SITE_URL}/#website` },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
            { "@type": "ListItem", position: 2, name: item.breadcrumbName, item: url },
          ],
        },
      ],
    };

    html = html.replace(
      "</head>",
      `  <script type="application/ld+json">${JSON.stringify(routeJsonLd)}</script>\n  </head>`,
    );
  }

  // Inject semantic fallback inside #root while preserving the initial loader (React 18 createRoot replaces #root on mount)
  if (html.includes("<!-- SEO_FALLBACK -->")) {
    html = html.replace("<!-- SEO_FALLBACK -->", buildSemanticFallback(item));
  } else {
    html = html.replace(
      '<div id="root"></div>',
      `<div id="root">${buildSemanticFallback(item)}</div>`,
    );
  }

  return html;
};

const writeSitemap = (allRoutes) => {
  const today = new Date().toISOString().split("T")[0];
  const urls = allRoutes
    .map(
      (item) => `  <url>
    <loc>${SITE_URL}${item.route === "/" ? "/" : item.route}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${item.changefreq || "weekly"}</changefreq>
    <priority>${item.priority || "0.7"}</priority>
  </url>`,
    )
    .join("\n");

  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  fs.writeFileSync(path.join(DIST_DIR, "sitemap.xml"), xml, "utf8");
};

const run = async () => {
  const indexPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexPath)) {
    console.error("dist/index.html not found. Run vite build first.");
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexPath, "utf8");
  const dynamicProjectRoutes = await fetchProjectSlugs();
  const allRoutes = [...ROUTES, ...dynamicProjectRoutes];

  for (const item of allRoutes) {
    const html = renderRouteHtml(baseHtml, item);
    if (item.route === "/") {
      fs.writeFileSync(indexPath, html, "utf8");
    } else {
      const routeDir = path.join(DIST_DIR, item.route.replace(/^\//, ""));
      fs.mkdirSync(routeDir, { recursive: true });
      fs.writeFileSync(path.join(routeDir, "index.html"), html, "utf8");
    }
  }

  writeSitemap(allRoutes);
  console.log(
    `[prerender-seo] Generated static SEO HTML & sitemap for ${allRoutes.length} routes (${dynamicProjectRoutes.length} dynamic projects).`,
  );
};

run();
