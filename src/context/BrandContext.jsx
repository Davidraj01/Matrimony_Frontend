import { createContext, useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { BRAND as STATIC_BRAND } from "../config/brand.js";
import { API_BASE_URL, IMAGE_BASE_URL } from "../services/config.js";
import { generateShades, applyShades } from "../utils/colorShades.js";
import { googleFontsHref } from "../utils/fonts.js";

// What the app renders until the DB fetch below resolves, and what it
// falls back to if that fetch fails — src/config/brand.js's env-var
// defaults, which are themselves Royal Matrimony's real current values.
// So the very first paint and any offline/error state are never blank.
const DEFAULT_STATE = {
  name: STATIC_BRAND.name,
  tagline: STATIC_BRAND.tagline,
  icon: STATIC_BRAND.icon,
  logoUrl: "",
  primaryColor: "#9b1c2c",
  goldColor: "#c9a227",
  supportEmail: STATIC_BRAND.supportEmail,
  contactEmail: STATIC_BRAND.contactEmail,
  supportPhone: STATIC_BRAND.supportPhone,
  address: STATIC_BRAND.address,
  workingHours: STATIC_BRAND.workingHours,
  siteUrl: STATIC_BRAND.siteUrl,
  seo: {
    metaTitle: "Royal Matrimony — Find Verified Brides & Grooms | Trusted Matchmaking Site",
    metaDescription:
      "Royal Matrimony helps you find your perfect life partner with verified profiles, secure matchmaking, and a trusted, privacy-first experience.",
    metaKeywords: "matrimony, matrimonial site, marriage bureau, find bride, find groom",
    gaId: "",
  },
  theme: { headingFont: "", bodyFont: "" },
};

const BrandCtx = createContext(DEFAULT_STATE);

// Loads a Google Font <link> once per family and points the matching CSS
// variable at it. "" (default) does nothing — the CSS variable then falls
// back to the stack already defined in index.css.
function loadGoogleFont(name, cssVar) {
  if (!name) return;
  window.__loadedFonts = window.__loadedFonts || new Set();
  if (!window.__loadedFonts.has(name)) {
    const href = googleFontsHref(name);
    if (!href) return;
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = href;
    document.head.appendChild(link);
    window.__loadedFonts.add(name);
  }
  const fallback = cssVar === "--font-heading" ? "serif" : "sans-serif";
  document.documentElement.style.setProperty(cssVar, `"${name}", ${fallback}`);
}

function loadGoogleAnalytics(gaId) {
  if (!gaId || window.__loadedGaId === gaId) return;
  window.__loadedGaId = gaId;
  const script = document.createElement("script");
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
  document.head.appendChild(script);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag("js", new Date());
  gtag("config", gaId);
}

export function BrandProvider({ children }) {
  const [brand, setBrand] = useState(DEFAULT_STATE);

  // This provider's own <Helmet> below takes over title/description/
  // keywords/OG/Twitter tags for the whole app's lifetime, so the
  // pre-hydration copies in index.html only need removing once — nothing
  // ever hands control back to them.
  useEffect(() => {
    document.querySelectorAll("[data-static-seo]").forEach((n) => n.remove());
  }, []);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/settings`);
        if (!res.ok) return;
        const data = await res.json();
        const b = data.branding || {};
        const seo = data.seo || {};
        const theme = data.theme || {};

        setBrand({
          name: b.name || DEFAULT_STATE.name,
          tagline: b.tagline || DEFAULT_STATE.tagline,
          icon: b.icon || DEFAULT_STATE.icon,
          logoUrl: b.logo ? `${IMAGE_BASE_URL}${b.logo}` : "",
          primaryColor: b.primaryColor || DEFAULT_STATE.primaryColor,
          goldColor: b.goldColor || DEFAULT_STATE.goldColor,
          supportEmail: b.supportEmail || DEFAULT_STATE.supportEmail,
          contactEmail: b.contactEmail || DEFAULT_STATE.contactEmail,
          supportPhone: b.supportPhone || DEFAULT_STATE.supportPhone,
          address: b.address || DEFAULT_STATE.address,
          workingHours: b.workingHours || DEFAULT_STATE.workingHours,
          siteUrl: DEFAULT_STATE.siteUrl,
          seo: {
            metaTitle: seo.metaTitle || DEFAULT_STATE.seo.metaTitle,
            metaDescription: seo.metaDescription || DEFAULT_STATE.seo.metaDescription,
            metaKeywords: seo.metaKeywords || DEFAULT_STATE.seo.metaKeywords,
            gaId: seo.gaId || "",
          },
          theme: {
            headingFont: theme.headingFont || "",
            bodyFont: theme.bodyFont || "",
          },
        });

        if (b.primaryColor) applyShades("brand", generateShades(b.primaryColor));
        if (b.goldColor) applyShades("gold", generateShades(b.goldColor));
        loadGoogleAnalytics(seo.gaId);
        loadGoogleFont(theme.headingFont, "--font-heading");
        loadGoogleFont(theme.bodyFont, "--font-body");
      } catch {
        // Keep DEFAULT_STATE — a failed fetch should never blank the site.
      }
    })();
  }, []);

  return (
    <BrandCtx.Provider value={brand}>
      {/* Site-wide SEO defaults, set by the admin's Settings > SEO form.
          Any page that renders its own <Helmet> (Blog, BlogPost) overrides
          these automatically — react-helmet-async resolves by render order,
          and page-level Helmets mount deeper in the tree than this one. */}
      <Helmet>
        <title>{brand.seo.metaTitle}</title>
        <meta name="description" content={brand.seo.metaDescription} />
        <meta name="keywords" content={brand.seo.metaKeywords} />
        <meta property="og:site_name" content={brand.name} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={brand.seo.metaTitle} />
        <meta property="og:description" content={brand.seo.metaDescription} />
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content={brand.seo.metaTitle} />
        <meta name="twitter:description" content={brand.seo.metaDescription} />
      </Helmet>
      {children}
    </BrandCtx.Provider>
  );
}

// useBrand() itself lives in ./useBrand.js, not here — a file that exports
// both a component and a hook breaks React Fast Refresh.
export { BrandCtx };
