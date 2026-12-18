import { useBrand } from "../hooks/useBrand.js";

// brand.logoUrl is always populated — the admin's uploaded logo (Settings >
// Branding) if one's set, otherwise Royal Matrimony's real logo graphic
// (see DEFAULT_LOGO_URL in BrandContext.jsx) — never the icon + name text
// pairing earlier pages used before an actual logo asset existed.
export default function BrandMark({ className = "" }) {
  const brand = useBrand();
  return <img src={brand.logoUrl} alt={brand.name} className={`h-12 w-auto ${className}`} />;
}
