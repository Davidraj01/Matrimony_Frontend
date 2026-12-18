import { useEffect, useState } from "react";
import { Bell, BellOff } from "lucide-react";
import toast from "react-hot-toast";
import { isPushSupported, getExistingSubscription, enablePush, disablePush } from "../utils/pushNotifications.js";

const VARIANTS = {
  light: "justify-center bg-gray-100 hover:bg-brand-50 text-gray-700 hover:text-brand-600",
  dark: "text-slate-300 hover:bg-slate-800 hover:text-white",
};

// Lets a member or admin turn on/off browser push notifications for this
// device — members get new interests/matches/admin announcements, admins
// get alerts like a payment awaiting review. One subscription per browser,
// so "enabled" here only reflects this device.
export default function PushToggle({ className = "", variant = "light" }) {
  const [supported, setSupported] = useState(true);
  const [enabled, setEnabled] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!isPushSupported()) {
      setSupported(false);
      return;
    }
    getExistingSubscription().then((sub) => setEnabled(!!sub));
  }, []);

  const toggle = async () => {
    setLoading(true);
    try {
      if (enabled) {
        await disablePush();
        setEnabled(false);
        toast.success("Notifications turned off for this device");
      } else {
        await enablePush();
        setEnabled(true);
        toast.success("Notifications enabled");
      }
    } catch (err) {
      toast.error(err.message || "Couldn't update notification settings");
    } finally {
      setLoading(false);
    }
  };

  if (!supported) return null;

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={loading}
      className={`w-full flex items-center gap-3 px-4 py-2 rounded-lg text-sm disabled:opacity-60 ${VARIANTS[variant]} ${className}`}
    >
      {enabled ? <BellOff size={15} /> : <Bell size={15} />}
      {enabled ? "Disable notifications" : "Enable notifications"}
    </button>
  );
}
