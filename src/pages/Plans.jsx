import React, { useEffect, useState, useRef } from "react";
import { getPlans, getMyPlan } from "../services/planApi";
import API from "../services/axios";
import {
  getPaymentMethods,
  submitManualPayment,
  getMyBillings,
  downloadInvoice,
} from "../services/paymentApi";
import { fileUrl } from "../services/adminApi";
import toast from "react-hot-toast";
import { COLORS } from "../../utils/colors.js";
import { useBrand } from "../hooks/useBrand.js";

export default function Plans() {
  const brand = useBrand();
  const [plans, setPlans] = useState([]);
  const [currentPlan, setCurrentPlan] = useState(null);
  const [loading, setLoading] = useState(false);
  const rzpInstanceRef = useRef(null); // ✅ tracks the live Razorpay instance

  const [methods, setMethods] = useState(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [billings, setBillings] = useState([]);

  useEffect(() => {
    fetchPlans();
    fetchMyPlan();
    fetchPaymentMethods();
    fetchBillings();

    // ✅ clean up any open checkout on unmount, the SDK-safe way
    return () => {
      if (rzpInstanceRef.current) {
        rzpInstanceRef.current.close();
        rzpInstanceRef.current = null;
      }
    };
  }, []);

  const fetchPlans = async () => {
    try {
      const data = await getPlans();
      setPlans(data);
    } catch {
      toast.error("Failed to load plans");
    }
  };

  const fetchMyPlan = async () => {
    try {
      const data = await getMyPlan();

      setCurrentPlan(data.subscription);

      localStorage.setItem("plan", data.subscription);

      const existingUser = JSON.parse(localStorage.getItem("user"));

      if (existingUser) {
        existingUser.subscription = data.subscription;
        existingUser.isPremium = data.subscription === "premium";

        localStorage.setItem("user", JSON.stringify(existingUser));
      }
    } catch {
      toast.error("Failed to load current plan");
    }
  };

  const fetchPaymentMethods = async () => {
    try {
      setMethods(await getPaymentMethods());
    } catch {
      // Checkout button still works for Razorpay via the env-var fallback
      // on the server, so a failure here isn't fatal — just quieter.
    }
  };

  const fetchBillings = async () => {
    try {
      setBillings(await getMyBillings());
    } catch {
      // Billing history is a nice-to-have on this page, not essential.
    }
  };

  // =========================
  // RAZORPAY PAYMENT
  // =========================
  const payWithRazorpay = async () => {
    try {
      setLoading(true);

      if (!window.Razorpay) {
        toast.error("Razorpay unavailable");
        return;
      }

      if (rzpInstanceRef.current) {
        rzpInstanceRef.current.close();
        rzpInstanceRef.current = null;
      }

      const { data } = await API.post("/payment/create-order");

      const options = {
        key: methods?.razorpay?.keyId,
        amount: data.amount,
        currency: "INR",
        order_id: data.id,
        name: brand.name,
        description: "Premium Plan",
        theme: { color: brand.primaryColor },
        modal: {
          ondismiss: function () {
            rzpInstanceRef.current = null;
          },
        },
        handler: async function (response) {
          try {
            await API.post("/payment/verify", {
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
              planType: "premium",
            });

            setCurrentPlan("premium");
            localStorage.setItem("plan", "premium");

            const existingUser = JSON.parse(localStorage.getItem("user"));
            if (existingUser) {
              existingUser.subscription = "premium";
              existingUser.isPremium = true;
              localStorage.setItem("user", JSON.stringify(existingUser));
            }

            toast.success("Payment successful 🎉");
            await fetchMyPlan();
            await fetchBillings();
          } catch (err) {
            toast.error(err.response?.data?.message || "Verification failed");
          } finally {
            rzpInstanceRef.current = null;
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzpInstanceRef.current = rzp;

      rzp.on("payment.failed", function (response) {
        toast.error(response.error.description || "Payment failed");
      });
      rzp.open();
    } catch {
      toast.error("Payment failed");
    } finally {
      setLoading(false);
    }
  };

  const hasManualMethod = methods?.qr?.enabled || methods?.bank?.enabled;
  const onlyRazorpay = methods?.razorpay?.enabled && !hasManualMethod;

  const handleUpgradeClick = () => {
    if (onlyRazorpay || !methods) {
      payWithRazorpay();
    } else {
      setCheckoutOpen(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 md:p-6 pb-20">
      {/* HEADER */}
      <div
        className={`p-6 rounded-xl text-white bg-gradient-to-r ${COLORS.primary}`}
      >
        <h2 className="text-xl md:text-2xl font-bold">Choose Your Plan</h2>

        <p className="text-sm opacity-90 mt-1">
          Upgrade to unlock premium features
        </p>
      </div>

      {/* PLANS */}
      <div className="grid sm:grid-cols-2 gap-6 mt-6 max-w-4xl mx-auto">
        {plans.map((plan) => {
          const isPremium = plan.name === "premium";

          const isCurrent = currentPlan === plan.name;

          const isPremiumUser = currentPlan === "premium";

          return (
            <div
              key={plan.name}
              className={`rounded-xl p-6 shadow transition relative ${
                isPremium
                  ? "border-2 border-brand-500 scale-105 bg-white"
                  : "bg-white"
              }`}
            >
              {/* TAG */}
              {isPremium && (
                <span className="absolute top-2 right-2 bg-brand-500 text-white text-xs px-2 py-1 rounded">
                  Popular
                </span>
              )}

              {/* TITLE */}
              <h3 className="text-lg font-bold capitalize">{plan.name}</h3>

              {/* PRICE */}
              <p className="text-2xl font-bold mt-2">
                ₹{plan.price}
                <span className="text-sm text-gray-500"> / month</span>
              </p>

              {/* FEATURES */}
              <ul className="mt-4 space-y-2 text-sm text-gray-600">
                {plan.features.map((f, i) => (
                  <li key={i}>✔ {f}</li>
                ))}
              </ul>

              {/* BUTTON */}
              {isCurrent ? (
                <button className="bg-gray-300 w-full py-2 rounded mt-6">
                  Active Plan ✅
                </button>
              ) : isPremiumUser && plan.name === "free" ? (
                <button className="bg-gray-200 w-full py-2 rounded mt-6 cursor-not-allowed">
                  Not Available
                </button>
              ) : (
                <button
                  disabled={loading}
                  onClick={handleUpgradeClick}
                  className={`mt-6 w-full py-2 rounded text-white bg-gradient-to-r ${COLORS.primary}`}
                >
                  {loading ? "Processing..." : "Upgrade Now"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* BILLING HISTORY */}
      {billings.length > 0 && (
        <div className="max-w-4xl mx-auto mt-8 bg-white rounded-xl shadow p-4 sm:p-6">
          <h3 className="font-bold text-gray-800 mb-3">Billing history</h3>
          <div className="space-y-2">
            {billings.map((b) => (
              <div
                key={b._id}
                className="flex items-center justify-between text-sm border-b border-gray-100 last:border-0 py-2"
              >
                <div>
                  <p className="font-medium text-gray-800 capitalize">
                    {b.planType} — ₹{b.amount}
                  </p>
                  <p className="text-xs text-gray-400">
                    {new Date(b.createdAt).toLocaleDateString()} ·{" "}
                    <span className="capitalize">{b.status.replace("_", " ")}</span>
                  </p>
                </div>
                {b.status === "success" ? (
                  <button
                    onClick={() => downloadInvoice(b._id)}
                    className="text-xs rounded-lg border border-brand-200 text-brand-600 px-3 py-1.5 hover:bg-brand-50"
                  >
                    Download invoice
                  </button>
                ) : (
                  <span className="text-xs text-gray-400 capitalize">
                    {b.status.replace("_", " ")}
                  </span>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {checkoutOpen && methods && (
        <CheckoutModal
          methods={methods}
          onClose={() => setCheckoutOpen(false)}
          onPayRazorpay={() => {
            setCheckoutOpen(false);
            payWithRazorpay();
          }}
          onSubmitted={async () => {
            setCheckoutOpen(false);
            await fetchBillings();
          }}
        />
      )}
    </div>
  );
}

function CheckoutModal({ methods, onClose, onPayRazorpay, onSubmitted }) {
  const [tab, setTab] = useState(
    methods.razorpay?.enabled ? "razorpay" : methods.qr?.enabled ? "qr" : "bank",
  );
  const [reference, setReference] = useState("");
  const [proofFile, setProofFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const availableTabs = [
    methods.razorpay?.enabled && { key: "razorpay", label: "Pay online" },
    methods.qr?.enabled && { key: "qr", label: "QR code" },
    methods.bank?.enabled && { key: "bank", label: "Bank transfer" },
  ].filter(Boolean);

  const submitManual = async (e) => {
    e.preventDefault();
    if (!reference.trim()) {
      toast.error("Enter the transaction reference / UTR");
      return;
    }
    setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append("method", tab);
      fd.append("reference", reference.trim());
      if (proofFile) fd.append("proofImage", proofFile);
      await submitManualPayment(fd);
      toast.success("Submitted — you'll be notified once it's verified");
      await onSubmitted();
    } catch (err) {
      toast.error(err.message || "Failed to submit payment");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-xl bg-white p-5 shadow-xl max-h-[85vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="text-base font-semibold text-gray-800">Choose how to pay</h3>
          <button type="button" onClick={onClose} className="text-gray-400 hover:text-gray-600">
            ✕
          </button>
        </div>

        <div className="flex gap-1.5 mb-4">
          {availableTabs.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              onClick={() => setTab(key)}
              className={`text-sm px-3 py-1.5 rounded-lg ${
                tab === key ? "bg-brand-500 text-white" : "bg-gray-100 text-gray-600"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {tab === "razorpay" && (
          <div className="space-y-3">
            <p className="text-sm text-gray-600">
              Pay instantly by card, UPI, or netbanking via Razorpay.
            </p>
            <button
              onClick={onPayRazorpay}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white py-2 rounded-lg text-sm font-medium"
            >
              Continue to Razorpay
            </button>
          </div>
        )}

        {tab === "qr" && (
          <form onSubmit={submitManual} className="space-y-3">
            {methods.qr.image && (
              <img
                src={fileUrl(methods.qr.image)}
                alt="Payment QR code"
                className="mx-auto h-48 w-48 object-contain rounded-lg border border-gray-200"
              />
            )}
            <p className="text-sm text-gray-600">{methods.qr.instructions}</p>
            <ManualProofFields
              reference={reference}
              setReference={setReference}
              setProofFile={setProofFile}
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white py-2 rounded-lg text-sm font-medium disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit for verification"}
            </button>
          </form>
        )}

        {tab === "bank" && (
          <form onSubmit={submitManual} className="space-y-3">
            <div className="rounded-lg bg-gray-50 p-3 text-sm space-y-1">
              <p>
                <span className="text-gray-500">Account name:</span>{" "}
                <span className="font-medium">{methods.bank.accountName}</span>
              </p>
              <p>
                <span className="text-gray-500">Account number:</span>{" "}
                <span className="font-medium">{methods.bank.accountNumber}</span>
              </p>
              <p>
                <span className="text-gray-500">IFSC:</span>{" "}
                <span className="font-medium">{methods.bank.ifsc}</span>
              </p>
              <p>
                <span className="text-gray-500">Bank:</span>{" "}
                <span className="font-medium">{methods.bank.bankName}</span>
              </p>
            </div>
            <p className="text-sm text-gray-600">{methods.bank.instructions}</p>
            <ManualProofFields
              reference={reference}
              setReference={setReference}
              setProofFile={setProofFile}
            />
            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-brand-500 hover:bg-brand-600 text-white py-2 rounded-lg text-sm font-medium disabled:opacity-60"
            >
              {submitting ? "Submitting…" : "Submit for verification"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

function ManualProofFields({ reference, setReference, setProofFile }) {
  return (
    <>
      <div>
        <label className="block text-xs text-gray-500 mb-1">Transaction reference / UTR</label>
        <input
          value={reference}
          onChange={(e) => setReference(e.target.value)}
          className="w-full rounded-lg border border-gray-300 text-sm p-2 outline-none focus:ring-2 focus:ring-brand-500"
        />
      </div>
      <div>
        <label className="block text-xs text-gray-500 mb-1">Payment screenshot (optional)</label>
        <input
          type="file"
          accept="image/*"
          onChange={(e) => setProofFile(e.target.files[0])}
          className="w-full text-sm"
        />
      </div>
    </>
  );
}
