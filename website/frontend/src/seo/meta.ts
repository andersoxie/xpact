// SEO facts for every page, in one place (website/docs/seo.md explains each choice).
// Used twice: by scripts/prerender.mjs at build time (real HTML per page for Google)
// and by applySeo() in the browser when the visitor moves between pages.
import { REPO } from "../data/site";

export const SITE_URL = "https://xpact.bsharp.se";
export const SITE_NAME = "XPact";

export interface RouteMeta {
  /** URL path with a trailing slash: the server serves dist/<page>/index.html there without a redirect. */
  path: string;
  /** Under ~60 characters, main search phrase first. */
  title: string;
  /** Under ~160 characters, says exactly what the page gives the reader. */
  description: string;
  /** Breadcrumb label. */
  label: string;
  /** Source file, used for an honest <lastmod> in the sitemap. */
  source: string;
}

export const ROUTES: RouteMeta[] = [
  {
    path: "/",
    label: "Home",
    title: "XPact – XML Parser & Online XML Validator for Developers",
    description:
      "XPact is an XML 1.0 parser with an Expat-compatible C API. Check your XML online for free and see W3C conformance results and benchmarks against Expat.",
    source: "src/pages/Home.tsx",
  },
  {
    path: "/validator/",
    label: "XML Validator",
    title: "Online XML Validator – Check if XML Is Well-Formed | XPact",
    description:
      "Free online XML validator: paste or upload XML and check that it is well-formed XML 1.0. Get the exact error, line and column, plus every parser event.",
    source: "src/pages/Validator.tsx",
  },
  {
    path: "/docs/",
    label: "Documentation",
    title: "XML Parser Documentation – C API and C# Examples | XPact",
    description:
      "How to install and use the XPact XML parsing library: the Expat-compatible C API, C and C# examples, the REST API, supported features and known limits.",
    source: "src/pages/Docs.tsx",
  },
  {
    path: "/benchmarks/",
    label: "Benchmarks",
    title: "XML Parser Benchmarks and W3C Conformance Results | XPact",
    description:
      "Reproducible W3C XML conformance results and speed benchmarks for the XPact XML parser, compared side by side with native Expat 2.8.1.",
    source: "src/pages/Benchmarks.tsx",
  },
  {
    path: "/comparison/",
    label: "XPact vs Expat",
    title: "XPact vs Expat – XML Parser Comparison Report",
    description:
      "XPact compared with Expat on the W3C XML test suite: matching verdicts, differences, parsing in pieces, and the full test-suite report.",
    source: "src/pages/Comparison.tsx",
  },
  {
    path: "/project/",
    label: "Project",
    title: "The XPact XML Parser Project – Roadmap and Status",
    description:
      "Who builds the XPact XML parser, the roadmap, how the website works, and how to report a problem with the parser or the online XML validator.",
    source: "src/pages/Project.tsx",
  },
];

const NOT_FOUND: RouteMeta = {
  path: "",
  label: "Page not found",
  title: "Page not found | XPact",
  description: "This page does not exist on the XPact website.",
  source: "",
};

/** "/docs" and "/docs/" both find the Documentation page. */
export function findRoute(pathname: string): RouteMeta | null {
  const clean = pathname.replace(/\/+$/, "") + "/";
  return ROUTES.find((r) => r.path === clean) ?? null;
}

function jsonLd(route: RouteMeta): object[] {
  const url = SITE_URL + route.path;
  const blocks: object[] = [
    { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL + "/" },
  ];
  if (route.path === "/") {
    // No aggregateRating: there are no real user ratings, and Google forbids made-up ones.
    blocks.push({
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: SITE_NAME,
      description: route.description,
      url,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Windows, Linux",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      sameAs: [REPO],
    });
  } else if (route.path === "/validator/") {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "WebApplication",
      name: "XPact Online XML Validator",
      description: route.description,
      url,
      applicationCategory: "DeveloperApplication",
      browserRequirements: "Requires JavaScript",
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    });
  }
  if (route.path !== "/") {
    blocks.push({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: SITE_URL + "/" },
        { "@type": "ListItem", position: 2, name: route.label, item: url },
      ],
    });
  }
  return blocks;
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

/** The <head> tags for one page, as HTML (build time). */
export function headFor(path: string): string {
  const r = findRoute(path) ?? NOT_FOUND;
  const url = SITE_URL + r.path;
  return [
    `<title>${esc(r.title)}</title>`,
    `<meta name="description" content="${esc(r.description)}" />`,
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="index, follow, max-snippet:-1, max-image-preview:large" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:title" content="${esc(r.title)}" />`,
    `<meta property="og:description" content="${esc(r.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta name="twitter:card" content="summary" />`,
    ...jsonLd(r).map((b) => `<script type="application/ld+json">${JSON.stringify(b).replace(/</g, "\\u003c")}</script>`),
  ].join("\n    ");
}

function setMeta(attr: "name" | "property", key: string, value: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.content = value;
}

/** Keep title, description, canonical and robots right after a page change in the browser. */
export function applySeo(pathname: string) {
  const r = findRoute(pathname);
  const m = r ?? NOT_FOUND;
  document.title = m.title;
  setMeta("name", "description", m.description);
  setMeta("property", "og:title", m.title);
  setMeta("property", "og:description", m.description);
  // A missing page must never be indexed (no soft 404s).
  setMeta("name", "robots", r ? "index, follow, max-snippet:-1, max-image-preview:large" : "noindex");
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (r) {
    if (!link) {
      link = document.createElement("link");
      link.rel = "canonical";
      document.head.appendChild(link);
    }
    link.href = SITE_URL + r.path;
    setMeta("property", "og:url", link.href);
  } else link?.remove();
}
