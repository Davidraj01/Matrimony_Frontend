import { useBrand } from "../hooks/useBrand.js";

export default function ContactUs() {
  const brand = useBrand();
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-6">Contact Us</h1>

      <div className="space-y-4 text-gray-700">
        <p>
          <strong>Company:</strong> {brand.name}
        </p>

        <p>
          <strong>Phone:</strong> {brand.supportPhone}
        </p>

        <p>
          <strong>Email:</strong>
          {brand.contactEmail}
        </p>

        <p>
          <strong>Address:</strong>
          {brand.address}
        </p>

        <p>
          <strong>Working Hours:</strong>
          {brand.workingHours}
        </p>
      </div>
    </div>
  );
}
