import { useBrand } from "../hooks/useBrand.js";

// Renders the admin's uploaded logo if one's set (Settings > Branding),
// otherwise falls back to the icon + name text pairing every page already
// used before logos existed.
export default function BrandMark({ className = "" }) {
  const brand = useBrand();
  if (brand.logoUrl) {
    return <img src={brand.logoUrl} alt={brand.name} className={`h-8 ${className}`} />;
  }
  return (
    <span className={className}>
      {brand.icon}
      {brand.name}
    </span>
  );
}
