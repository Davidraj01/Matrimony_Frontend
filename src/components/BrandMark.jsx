import { useBrand } from "../hooks/useBrand.js";
import defaultLogo from "../assets/logo.png";

// Renders the admin's uploaded logo if one's set (Settings > Branding),
// otherwise Royal Matrimony's real logo graphic — not the icon + name text
// pairing earlier pages used before an actual logo asset existed.
export default function BrandMark({ className = "" }) {
  const brand = useBrand();
  const src = brand.logoUrl || defaultLogo;
  return <img src={src} alt={brand.name} className={`h-10 w-auto ${className}`} />;
}
