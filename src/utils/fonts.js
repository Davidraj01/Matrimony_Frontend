// Curated so every option is already proven to render well for this kind
// of site, and so BrandContext only ever has to load fonts it knows exist
// on Google Fonts with these exact weights. "" is always "use the site's
// built-in default" — never loads anything.
export const HEADING_FONTS = [
  { value: "", label: "Default (serif)" },
  { value: "Playfair Display", label: "Playfair Display — elegant serif", weights: "600;700" },
  { value: "Cormorant Garamond", label: "Cormorant Garamond — classic serif", weights: "600;700" },
  { value: "Merriweather", label: "Merriweather — warm serif", weights: "700" },
  { value: "Poppins", label: "Poppins — modern sans", weights: "600;700" },
  { value: "Montserrat", label: "Montserrat — bold sans", weights: "600;700" },
];

export const BODY_FONTS = [
  { value: "", label: "Default (system sans)" },
  { value: "Inter", label: "Inter", weights: "400;500;600" },
  { value: "Nunito Sans", label: "Nunito Sans", weights: "400;600" },
  { value: "Open Sans", label: "Open Sans", weights: "400;600" },
  { value: "Lato", label: "Lato", weights: "400;700" },
  { value: "Source Sans 3", label: "Source Sans 3", weights: "400;600" },
];

const ALL_FONTS = [...HEADING_FONTS, ...BODY_FONTS];

export const findFont = (name) => ALL_FONTS.find((f) => f.value === name);

export const googleFontsHref = (name) => {
  const font = findFont(name);
  if (!font || !font.value) return null;
  const family = `${font.value.replace(/ /g, "+")}:wght@${font.weights}`;
  return `https://fonts.googleapis.com/css2?family=${family}&display=swap`;
};
