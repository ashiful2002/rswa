import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DIST_DIR = path.resolve(__dirname, "../dist");
const SITE_URL = "https://rswaa.vercel.app";

const ROUTES = [
  {
    route: "/blood",
    title: "RSWA Blood Bank | Rowmari Virtual Blood Bank & Donor Directory",
    description:
      "Search and contact verified blood donors in Rowmari through RSWA Virtual Blood Bank (Rowmari Blood Bank). Find A+, A-, B+, B-, O+, O-, AB+, AB- donors in Rowmari, Kurigram.",
    keywords:
      "RSWA, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari Blood Donor, Emergency Blood Donor Rowmari, Kurigram Blood Bank, রৌমারী ব্লাড ব্যাংক",
    schemaType: "MedicalWebPage",
    breadcrumbName: "Blood Bank",
  },
  {
    route: "/numbers",
    title: "Rowmari Emergency Numbers & Bus Schedules | RSWA",
    description:
      "Find essential Rowmari emergency contact numbers (Hospital, Police, Ambulance, Fire Service) and Rowmari bus schedules (Rifat, Poly, Siam Paribahan) provided by RSWA.",
    keywords:
      "Rowmari emergency numbers, Rowmari hospital phone number, Rowmari police station contact, Rowmari bus counter number, RSWA emergency contacts",
    schemaType: "WebPage",
    breadcrumbName: "Emergency Numbers",
  },
  {
    route: "/projects",
    title: "RSWA Projects & Initiatives | Rowmari Students Welfare Association",
    description:
      "Explore RSWA's completed educational, health, relief, cultural, and environmental projects in Rowmari, Kurigram.",
    keywords:
      "RSWA projects, Rowmari Students Welfare Association initiatives, Rowmari social welfare, RSWA impact",
    schemaType: "CollectionPage",
    breadcrumbName: "Projects",
  },
  {
    route: "/student-award",
    title: "RSWA Student Award (কৃতি শিক্ষার্থী সংবর্ধনা) | RSWA",
    description:
      "Apply for RSWA Student Award (কৃতি শিক্ষার্থী সংবর্ধনা) for Public University Admission, HSC, and SSC GPA-5 achievers from Rowmari Upazila.",
    keywords:
      "RSWA Student Award, কৃতি শিক্ষার্থী সংবর্ধনা, Rowmari student award, RSWA scholarship, Rowmari GPA 5",
    schemaType: "WebPage",
    breadcrumbName: "Student Award",
  },
  {
    route: "/add-bg",
    title: "Register as a Blood Donor | RSWA Blood Bank",
    description:
      "Join the RSWA Virtual Blood Bank (Rowmari Blood Bank) by registering your blood group and contact details to help save lives in Rowmari.",
    keywords:
      "register blood donor Rowmari, add blood group RSWA, rswa blood bank registration, rowmari blood donor",
    schemaType: "WebPage",
    breadcrumbName: "Register Blood Donor",
  },
  {
    route: "/about",
    title: "About RSWA | Rowmari Students Welfare Association",
    description:
      "Learn about the history, mission, and constitution of Rowmari Students Welfare Association (RSWA), established in 2009.",
    keywords:
      "About RSWA, Rowmari Students Welfare Association history, RSWA constitution, Rowmari student organization",
    schemaType: "AboutPage",
    breadcrumbName: "About",
  },
  {
    route: "/blog",
    title: "RSWA Blog & News | Rowmari Students Welfare Association",
    description:
      "Read latest news, community stories, and social welfare updates from Rowmari Students Welfare Association (RSWA).",
    keywords:
      "RSWA blog, RSWA news, Rowmari Students Welfare Association updates, Rowmari community news",
    schemaType: "Blog",
    breadcrumbName: "Blog",
  },
];

const escapeHtmlAttr = (str) =>
  str
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

const replaceMetaTag = (html, pattern, replacement) => {
  if (pattern.test(html)) {
    return html.replace(pattern, replacement);
  }
  return html;
};

const run = () => {
  const indexPath = path.join(DIST_DIR, "index.html");
  if (!fs.existsSync(indexPath)) {
    console.error("dist/index.html not found. Run vite build first.");
    process.exit(1);
  }

  const baseHtml = fs.readFileSync(indexPath, "utf8");

  for (const item of ROUTES) {
    const url = `${SITE_URL}${item.route}`;
    const safeTitle = escapeHtmlAttr(item.title);
    const safeDesc = escapeHtmlAttr(item.description);
    const safeKeywords = escapeHtmlAttr(item.keywords);

    let html = baseHtml;
    html = replaceMetaTag(
      html,
      /<title>[\s\S]*?<\/title>/,
      `<title>${safeTitle}</title>`,
    );
    html = replaceMetaTag(
      html,
      /<meta name="title" content="[^"]*"\s*\/>/,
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
      /<link rel="canonical" href="[^"]*"\s*\/>/,
      `<link rel="canonical" href="${url}" />`,
    );
    html = replaceMetaTag(
      html,
      /<meta property="og:url" content="[^"]*"\s*\/>/,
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
      /<meta name="twitter:url" content="[^"]*"\s*\/>/,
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
            {
              "@type": "ListItem",
              position: 1,
              name: "Home",
              item: `${SITE_URL}/`,
            },
            {
              "@type": "ListItem",
              position: 2,
              name: item.breadcrumbName,
              item: url,
            },
          ],
        },
      ],
    };

    html = html.replace(
      "</head>",
      `  <script type="application/ld+json">${JSON.stringify(routeJsonLd)}</script>\n  </head>`,
    );

    const routeDir = path.join(DIST_DIR, item.route.replace(/^\//, ""));
    fs.mkdirSync(routeDir, { recursive: true });
    fs.writeFileSync(path.join(routeDir, "index.html"), html, "utf8");
  }

  console.log(
    `[prerender-seo] Generated static SEO HTML for ${ROUTES.length} routes.`,
  );
};

run();
