import { useEffect } from "react";

const SITE_URL = "https://rswaa.vercel.app";
const DEFAULT_IMAGE =
  "https://i.ibb.co.com/Y71y12yq/ADB58506-F4-DC-4-D18-852-E-3828-ABE49-ABE.png";

const upsertMeta = (selector, attrName, attrValue, content) => {
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
};

const SEO = ({
  title = "RSWA | Rowmari Students Welfare Association & Blood Bank",
  description = "RSWA (Rowmari Students Welfare Association) — Official portal for Rowmari Blood Bank (RSWA Blood Bank), Rowmari emergency numbers, student awards, and social welfare projects in Kurigram, Bangladesh since 2009.",
  keywords = "RSWA, rswa, Rowmari Students Welfare Association, blood bank, rswa blood, rowmari blood, rowmari blood bank, rswa blood bank, Rowmari emergency numbers, Kurigram, Bangladesh",
  canonicalPath,
  ogImage = DEFAULT_IMAGE,
  noIndex = false,
}) => {
  useEffect(() => {
    const path =
      canonicalPath !== undefined
        ? canonicalPath
        : typeof window !== "undefined"
          ? window.location.pathname
          : "/";
    const normalizedPath = path.startsWith("/") ? path : `/${path}`;
    const canonicalUrl = `${SITE_URL}${normalizedPath === "/" ? "/" : normalizedPath}`;

    // Document Title
    document.title = title;

    // Primary Meta
    upsertMeta('meta[name="title"]', "name", "title", title);
    upsertMeta('meta[name="description"]', "name", "description", description);
    upsertMeta('meta[name="keywords"]', "name", "keywords", keywords);
    upsertMeta(
      'meta[name="robots"]',
      "name",
      "robots",
      noIndex
        ? "noindex, nofollow"
        : "index, follow, max-image-preview:large, max-snippet:-1",
    );

    // Canonical Link
    let canonicalLink = document.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement("link");
      canonicalLink.setAttribute("rel", "canonical");
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute("href", canonicalUrl);

    // Open Graph
    upsertMeta('meta[property="og:title"]', "property", "og:title", title);
    upsertMeta(
      'meta[property="og:description"]',
      "property",
      "og:description",
      description,
    );
    upsertMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    upsertMeta('meta[property="og:image"]', "property", "og:image", ogImage);

    // Twitter
    upsertMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    upsertMeta(
      'meta[name="twitter:description"]',
      "name",
      "twitter:description",
      description,
    );
    upsertMeta('meta[name="twitter:url"]', "name", "twitter:url", canonicalUrl);
    upsertMeta('meta[name="twitter:image"]', "name", "twitter:image", ogImage);
  }, [title, description, keywords, canonicalPath, ogImage, noIndex]);

  return null;
};

export default SEO;
