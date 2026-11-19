// Single source of truth for everything that changes between white-label
// deployments: business name, domain, support contact, analytics id. Each
// client sets these via .env (see .env.example) before building — nothing
// here should be hardcoded anywhere else in the app.
export const BRAND = {
  name: import.meta.env.VITE_BRAND_NAME || "Royal Matrimony",
  tagline:
    import.meta.env.VITE_BRAND_TAGLINE ||
    "Find Verified Brides & Grooms | Trusted Matchmaking Site",
  icon: import.meta.env.VITE_BRAND_ICON || "👑",
  siteUrl: (import.meta.env.VITE_SITE_URL || "https://www.royalmatrimony.org").replace(/\/+$/, ""),
  supportEmail: import.meta.env.VITE_SUPPORT_EMAIL || "info@skiezdigital.com",
  contactEmail: import.meta.env.VITE_CONTACT_EMAIL || "royalmatrimonychennai@gmail.com",
  supportPhone: import.meta.env.VITE_SUPPORT_PHONE || "+91 9994401291",
  address:
    import.meta.env.VITE_BRAND_ADDRESS ||
    "No: 81/5, 6th Street, Shanthi Nagar, Chengalpattu District, Tamil Nadu - 603003",
  workingHours: import.meta.env.VITE_WORKING_HOURS || "9 AM - 6 PM",
};
