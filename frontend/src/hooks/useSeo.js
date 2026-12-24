import { useEffect } from "react";

const SITE = "Palace Vintage Crafts";
const SITE_URL = process.env.REACT_APP_SITE_URL;
const DEFAULTS = {
  title: "Vintage Furniture, Antiques & Old Doors | Palace Vintage Crafts",
  description: "Shop vintage and antique furniture, old doors, lighting, jewelry, art and decor at Palace Vintage Crafts. Browse the catalog and make an offer on any piece.",
};

const setMeta = (selector, content) => document.head.querySelector(selector)?.setAttribute("content", content);

const apply = ({ title, description, noindex, path = "/" }) => {
  document.title = title;
  document.head.querySelector('link[rel="canonical"]')?.setAttribute("href", SITE_URL + path);
  setMeta('meta[property="og:url"]', SITE_URL + path);
  setMeta('meta[name="description"]', description);
  setMeta('meta[property="og:title"]', title);
  setMeta('meta[property="og:description"]', description);
  setMeta('meta[name="twitter:title"]', title);
  setMeta('meta[name="twitter:description"]', description);
  setMeta('meta[name="robots"]', noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1");
};

// Per-page title, description and (optionally) structured data.
// `path` is the page's preferred address; it defaults to the current path without its query.
export const useSeo = ({ title, description, noindex = false, jsonLd = null, path } = {}) => {
  const ld = jsonLd ? JSON.stringify(jsonLd) : "";
  useEffect(() => {
    apply({
      title: title ? `${title} | ${SITE}` : DEFAULTS.title,
      description: description || DEFAULTS.description,
      noindex,
      path: path ?? window.location.pathname,
    });
    let script;
    if (ld) {
      script = document.createElement("script");
      script.type = "application/ld+json";
      script.text = ld;
      document.head.appendChild(script);
    }
    return () => {
      script?.remove();
      apply({ ...DEFAULTS, noindex: false });
    };
  }, [title, description, noindex, ld, path]);
};
