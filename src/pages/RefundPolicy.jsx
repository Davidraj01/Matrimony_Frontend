import { useBrand } from "../hooks/useBrand.js";

export default function RefundPolicy() {
  const brand = useBrand();
  return (
    <div className="max-w-5xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-4">Refund Policy</h1>

      <p className="text-gray-700 leading-7">
        All premium membership purchases made on {brand.name} are
        non-refundable. Refunds may only be considered in cases of duplicate
        transactions or technical payment failures. For refund-related queries,
        contact: {brand.supportEmail}
      </p>
    </div>
  );
}
