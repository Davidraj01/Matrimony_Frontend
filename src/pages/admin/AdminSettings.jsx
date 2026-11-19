import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getSettings, updateSettings, updateMyAccount, fileUrl } from "../../services/adminApi";

const emptyBranding = {
  name: "",
  tagline: "",
  icon: "",
  primaryColor: "#9b1c2c",
  goldColor: "#c9a227",
  supportEmail: "",
  contactEmail: "",
  supportPhone: "",
  address: "",
  workingHours: "",
};

const emptySeo = {
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
  gaId: "",
};

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [toggling, setToggling] = useState(false);

  const [branding, setBranding] = useState(emptyBranding);
  const [logoFile, setLogoFile] = useState(null);
  const [savingBranding, setSavingBranding] = useState(false);

  const [seo, setSeo] = useState(emptySeo);
  const [savingSeo, setSavingSeo] = useState(false);

  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const [account, setAccount] = useState({
    name: currentUser.name || "",
    currentPassword: "",
    newPassword: "",
  });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getSettings()
      .then((data) => {
        setSettings(data);
        if (data.branding) setBranding({ ...emptyBranding, ...data.branding });
        if (data.seo) setSeo({ ...emptySeo, ...data.seo });
      })
      .catch((err) => toast.error(err.message || "Failed to load settings"));
  }, []);

  const toggleMaintenance = async () => {
    setToggling(true);
    try {
      const updated = await updateSettings({
        maintenanceMode: !settings.maintenanceMode,
      });
      setSettings(updated);
      toast.success(
        updated.maintenanceMode ? "Maintenance mode enabled" : "Maintenance mode disabled",
      );
    } catch (err) {
      toast.error(err.message || "Failed to update settings");
    } finally {
      setToggling(false);
    }
  };

  const saveBranding = async (e) => {
    e.preventDefault();
    setSavingBranding(true);
    try {
      const fd = new FormData();
      Object.entries(branding).forEach(([key, value]) => fd.append(key, value));
      if (logoFile) fd.append("logo", logoFile);
      const updated = await updateSettings(fd);
      setSettings(updated);
      setBranding({ ...emptyBranding, ...updated.branding });
      setLogoFile(null);
      toast.success("Branding updated — live for every visitor now");
    } catch (err) {
      toast.error(err.message || "Failed to update branding");
    } finally {
      setSavingBranding(false);
    }
  };

  const saveSeo = async (e) => {
    e.preventDefault();
    setSavingSeo(true);
    try {
      const fd = new FormData();
      Object.entries(seo).forEach(([key, value]) => fd.append(key, value));
      const updated = await updateSettings(fd);
      setSettings(updated);
      setSeo({ ...emptySeo, ...updated.seo });
      toast.success("SEO settings updated");
    } catch (err) {
      toast.error(err.message || "Failed to update SEO settings");
    } finally {
      setSavingSeo(false);
    }
  };

  const saveAccount = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateMyAccount(account);
      const stored = JSON.parse(localStorage.getItem("user") || "{}");
      stored.name = res.name;
      localStorage.setItem("user", JSON.stringify(stored));
      toast.success("Account updated");
      setAccount({ name: res.name, currentPassword: "", newPassword: "" });
    } catch (err) {
      toast.error(err.message || "Failed to update account");
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-gray-300 text-sm p-2 outline-none focus:ring-2 focus:ring-brand-500";
  const labelClass = "block text-xs text-gray-500 mb-1";

  return (
    <div className="space-y-6 max-w-2xl">
      <h1 className="text-xl font-semibold text-gray-800">Settings</h1>

      <div className="rounded-xl bg-white border border-gray-200 p-4 space-y-3">
        <h2 className="text-sm font-medium text-gray-700">Site status</h2>
        {settings ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-800">Maintenance mode</p>
              <p className="text-xs text-gray-500">
                When on, the site returns a maintenance message to everyone except admins.
              </p>
            </div>
            <button
              onClick={toggleMaintenance}
              disabled={toggling}
              className={`shrink-0 rounded-full w-11 h-6 flex items-center px-0.5 transition-colors ${
                settings.maintenanceMode ? "bg-red-500 justify-end" : "bg-gray-300 justify-start"
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-white block" />
            </button>
          </div>
        ) : (
          <p className="text-sm text-gray-500">Loading…</p>
        )}
      </div>

      <form
        onSubmit={saveBranding}
        className="rounded-xl bg-white border border-gray-200 p-4 space-y-3"
      >
        <div>
          <h2 className="text-sm font-medium text-gray-700">Branding</h2>
          <p className="text-xs text-gray-500">
            Changes here apply live to every visitor — no redeploy needed.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Business name</label>
            <input
              value={branding.name}
              onChange={(e) => setBranding({ ...branding, name: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Icon (emoji, shown next to the name)</label>
            <input
              value={branding.icon}
              onChange={(e) => setBranding({ ...branding, icon: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Tagline</label>
          <input
            value={branding.tagline}
            onChange={(e) => setBranding({ ...branding, tagline: e.target.value })}
            className={inputClass}
          />
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Primary color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={branding.primaryColor}
                onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
              />
              <input
                value={branding.primaryColor}
                onChange={(e) => setBranding({ ...branding, primaryColor: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
          <div>
            <label className={labelClass}>Accent color</label>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={branding.goldColor}
                onChange={(e) => setBranding({ ...branding, goldColor: e.target.value })}
                className="h-9 w-12 rounded border border-gray-300 cursor-pointer"
              />
              <input
                value={branding.goldColor}
                onChange={(e) => setBranding({ ...branding, goldColor: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        </div>

        <div>
          <label className={labelClass}>Logo</label>
          <div className="flex items-center gap-3">
            {settings?.branding?.logo && (
              <img
                src={fileUrl(settings.branding.logo)}
                alt="Current logo"
                className="h-10 w-10 rounded object-contain border border-gray-200"
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setLogoFile(e.target.files[0])}
              className="text-sm"
            />
          </div>
          <p className="mt-1 text-xs text-gray-400">
            Replaces the icon + name in the sidebar once uploaded.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Support email (shown on Email Support page)</label>
            <input
              value={branding.supportEmail}
              onChange={(e) => setBranding({ ...branding, supportEmail: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Contact email (shown on Contact Us page)</label>
            <input
              value={branding.contactEmail}
              onChange={(e) => setBranding({ ...branding, contactEmail: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Phone</label>
            <input
              value={branding.supportPhone}
              onChange={(e) => setBranding({ ...branding, supportPhone: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Working hours</label>
            <input
              value={branding.workingHours}
              onChange={(e) => setBranding({ ...branding, workingHours: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Address</label>
          <textarea
            rows={2}
            value={branding.address}
            onChange={(e) => setBranding({ ...branding, address: e.target.value })}
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={savingBranding}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingBranding ? "Saving…" : "Save branding"}
        </button>
      </form>

      <form onSubmit={saveSeo} className="rounded-xl bg-white border border-gray-200 p-4 space-y-3">
        <div>
          <h2 className="text-sm font-medium text-gray-700">SEO</h2>
          <p className="text-xs text-gray-500">
            Default title/description for pages that don't set their own (blog posts always
            override these with their own content).
          </p>
        </div>

        <div>
          <label className={labelClass}>Default page title</label>
          <input
            value={seo.metaTitle}
            onChange={(e) => setSeo({ ...seo, metaTitle: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Default meta description</label>
          <textarea
            rows={2}
            value={seo.metaDescription}
            onChange={(e) => setSeo({ ...seo, metaDescription: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Meta keywords (comma-separated)</label>
          <textarea
            rows={2}
            value={seo.metaKeywords}
            onChange={(e) => setSeo({ ...seo, metaKeywords: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Google Analytics measurement ID</label>
          <input
            value={seo.gaId}
            onChange={(e) => setSeo({ ...seo, gaId: e.target.value })}
            placeholder="G-XXXXXXXXXX"
            className={inputClass}
          />
          <p className="mt-1 text-xs text-gray-400">
            Leave blank to disable analytics tracking entirely.
          </p>
        </div>

        <button
          type="submit"
          disabled={savingSeo}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingSeo ? "Saving…" : "Save SEO settings"}
        </button>
      </form>

      <form
        onSubmit={saveAccount}
        className="rounded-xl bg-white border border-gray-200 p-4 space-y-3"
      >
        <h2 className="text-sm font-medium text-gray-700">Your account</h2>
        <div>
          <label className={labelClass}>Name</label>
          <input
            value={account.name}
            onChange={(e) => setAccount({ ...account, name: e.target.value })}
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>Current password</label>
          <input
            type="password"
            value={account.currentPassword}
            onChange={(e) => setAccount({ ...account, currentPassword: e.target.value })}
            placeholder="Only needed when changing your password"
            className={inputClass}
          />
        </div>
        <div>
          <label className={labelClass}>New password</label>
          <input
            type="password"
            value={account.newPassword}
            onChange={(e) => setAccount({ ...account, newPassword: e.target.value })}
            placeholder="Leave blank to keep current password"
            className={inputClass}
          />
        </div>
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}
