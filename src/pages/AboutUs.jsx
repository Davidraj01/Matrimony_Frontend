import { useBrand } from "../hooks/useBrand.js";

export default function AboutUs() {
  const brand = useBrand();
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">About Us</h1>

      <p className="text-gray-700 leading-7">
        {brand.name} is a trusted matrimony platform helping individuals find
        meaningful and genuine life partners. Our mission is to provide a
        secure, reliable, and modern matchmaking experience with verified
        profiles and user-friendly features.
      </p>
    </div>
  );
}
