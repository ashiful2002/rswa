const SITE_URL = "https://rswaa.vercel.app";
const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`;
const DEFAULT_TITLE =
  "RSWA | Rowmari Students Welfare Association & Blood Bank";
const DEFAULT_DESCRIPTION =
  "Explore social welfare, educational, relief, and community projects by Rowmari Students Welfare Association (RSWA).";

const API_BASE = (
  process.env.VITE_API_URL ||
  process.env.VITE_BASE_URL ||
  "https://rswa-backend.vercel.app/api/v1"
).replace(/\/+$/, "");

const escapeHtml = (str = "") =>
  String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export default async function handler(req, res) {
  const rawSlug = req.query?.slug;
  const slug = Array.isArray(rawSlug) ? rawSlug[0] : rawSlug || "";
  const pageUrl = slug ? `${SITE_URL}/projects/${slug}` : `${SITE_URL}/projects`;

  let title = DEFAULT_TITLE;
  let description = DEFAULT_DESCRIPTION;
  let image = DEFAULT_IMAGE;

  if (slug) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(
        `${API_BASE}/projects/${encodeURIComponent(slug)}`,
        { signal: controller.signal },
      );
      if (response.ok) {
        const json = await response.json();
        const project = json?.data;
        if (project) {
          if (project.title) {
            title = `${project.title} | RSWA`;
          }
          if (project.summary || project.description) {
            description = (project.summary || project.description).slice(0, 280);
          }
          if (project.thumbnail) {
            image = project.thumbnail.startsWith("http")
              ? project.thumbnail
              : `${SITE_URL}${project.thumbnail.startsWith("/") ? "" : "/"}${project.thumbnail}`;
          }
        }
      }
    } catch (err) {
      console.error("[project-og] Failed to fetch project:", err);
    } finally {
      clearTimeout(timeout);
    }
  }

  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const safeImage = escapeHtml(image);
  const safeUrl = escapeHtml(pageUrl);

  const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <title>${safeTitle}</title>
    <meta name="description" content="${safeDesc}" />
    <link rel="canonical" href="${safeUrl}" />

    <!-- Open Graph / Facebook -->
    <meta property="og:type" content="article" />
    <meta property="og:site_name" content="RSWA - Rowmari Students Welfare Association" />
    <meta property="og:url" content="${safeUrl}" />
    <meta property="og:title" content="${safeTitle}" />
    <meta property="og:description" content="${safeDesc}" />
    <meta property="og:image" content="${safeImage}" />

    <!-- Twitter -->
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${safeUrl}" />
    <meta name="twitter:title" content="${safeTitle}" />
    <meta name="twitter:description" content="${safeDesc}" />
    <meta name="twitter:image" content="${safeImage}" />
  </head>
  <body>
    <main>
      <h1>${safeTitle}</h1>
      <p>${safeDesc}</p>
      <p><a href="${safeUrl}">${safeUrl}</a></p>
    </main>
  </body>
</html>`;

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.setHeader(
    "Cache-Control",
    "public, s-maxage=300, stale-while-revalidate=600",
  );
  return res.status(200).send(html);
}
