import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getSettings, updateSettings, updateMyAccount, fileUrl } from "../../services/adminApi";
import { HEADING_FONTS, BODY_FONTS } from "../../utils/fonts.js";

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

const emptyTheme = { headingFont: "", bodyFont: "" };

const emptyPayment = {
  razorpayEnabled: true,
  razorpayKeyId: "",
  razorpayKeySecret: "",
  qrEnabled: false,
  qrInstructions: "",
  bankEnabled: false,
  bankAccountName: "",
  bankAccountNumber: "",
  bankIfsc: "",
  bankName: "",
  bankInstructions: "",
};

const flattenPayment = (p) =>
  p
    ? {
        razorpayEnabled: p.razorpay?.enabled ?? true,
        razorpayKeyId: p.razorpay?.keyId || "",
        razorpayKeySecret: p.razorpay?.keySecret || "",
        qrEnabled: p.qr?.enabled ?? false,
        qrInstructions: p.qr?.instructions || "",
        bankEnabled: p.bank?.enabled ?? false,
        bankAccountName: p.bank?.accountName || "",
        bankAccountNumber: p.bank?.accountNumber || "",
        bankIfsc: p.bank?.ifsc || "",
        bankName: p.bank?.bankName || "",
        bankInstructions: p.bank?.instructions || "",
      }
    : emptyPayment;

const emptySms = {
  smsProvider: "fast2sms",
  fast2smsApiKey: "",
  twilioAccountSid: "",
  twilioAuthToken: "",
  twilioFromNumber: "",
  msg91AuthKey: "",
  msg91SenderId: "",
  msg91TemplateId: "",
};

const flattenSms = (s) =>
  s
    ? {
        smsProvider: s.provider || "fast2sms",
        fast2smsApiKey: s.fast2sms?.apiKey || "",
        twilioAccountSid: s.twilio?.accountSid || "",
        twilioAuthToken: s.twilio?.authToken || "",
        twilioFromNumber: s.twilio?.fromNumber || "",
        msg91AuthKey: s.msg91?.authKey || "",
        msg91SenderId: s.msg91?.senderId || "",
        msg91TemplateId: s.msg91?.templateId || "",
      }
    : emptySms;

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [toggling, setToggling] = useState(false);

  const [branding, setBranding] = useState(emptyBranding);
  const [logoFile, setLogoFile] = useState(null);
  const [savingBranding, setSavingBranding] = useState(false);

  const [seo, setSeo] = useState(emptySeo);
  const [savingSeo, setSavingSeo] = useState(false);

  const [theme, setTheme] = useState(emptyTheme);
  const [savingTheme, setSavingTheme] = useState(false);

  const [payment, setPayment] = useState(emptyPayment);
  const [qrFile, setQrFile] = useState(null);
  const [savingPayment, setSavingPayment] = useState(false);

  const [sms, setSms] = useState(emptySms);
  const [savingSms, setSavingSms] = useState(false);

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
        if (data.theme) setTheme({ ...emptyTheme, ...data.theme });
        if (data.payment) setPayment(flattenPayment(data.payment));
        if (data.sms) setSms(flattenSms(data.sms));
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

  const saveTheme = async (e) => {
    e.preventDefault();
    setSavingTheme(true);
    try {
      const fd = new FormData();
      Object.entries(theme).forEach(([key, value]) => fd.append(key, value));
      const updated = await updateSettings(fd);
      setSettings(updated);
      setTheme({ ...emptyTheme, ...updated.theme });
      toast.success("Theme updated");
    } catch (err) {
      toast.error(err.message || "Failed to update theme");
    } finally {
      setSavingTheme(false);
    }
  };

  const savePayment = async (e) => {
    e.preventDefault();
    setSavingPayment(true);
    try {
      const fd = new FormData();
      Object.entries(payment).forEach(([key, value]) => fd.append(key, value));
      if (qrFile) fd.append("qrImage", qrFile);
      const updated = await updateSettings(fd);
      setSettings(updated);
      setPayment(flattenPayment(updated.payment));
      setQrFile(null);
      toast.success("Payment methods updated");
    } catch (err) {
      toast.error(err.message || "Failed to update payment methods");
    } finally {
      setSavingPayment(false);
    }
  };

  const saveSms = async (e) => {
    e.preventDefault();
    setSavingSms(true);
    try {
      const fd = new FormData();
      Object.entries(sms).forEach(([key, value]) => fd.append(key, value));
      const updated = await updateSettings(fd);
      setSettings(updated);
      setSms(flattenSms(updated.sms));
      toast.success("SMS/OTP settings updated");
    } catch (err) {
      toast.error(err.message || "Failed to update SMS settings");
    } finally {
      setSavingSms(false);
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

      <form onSubmit={saveTheme} className="rounded-xl bg-white border border-gray-200 p-4 space-y-3">
        <div>
          <h2 className="text-sm font-medium text-gray-700">Fonts</h2>
          <p className="text-xs text-gray-500">
            Changes the typeface across the whole site. Leave on Default to keep the current look.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Heading font</label>
            <select
              value={theme.headingFont}
              onChange={(e) => setTheme({ ...theme, headingFont: e.target.value })}
              className={inputClass}
            >
              {HEADING_FONTS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>Body font</label>
            <select
              value={theme.bodyFont}
              onChange={(e) => setTheme({ ...theme, bodyFont: e.target.value })}
              className={inputClass}
            >
              {BODY_FONTS.map((f) => (
                <option key={f.value} value={f.value}>
                  {f.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingTheme}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingTheme ? "Saving…" : "Save fonts"}
        </button>
      </form>

      <form
        onSubmit={savePayment}
        className="rounded-xl bg-white border border-gray-200 p-4 space-y-5"
      >
        <div>
          <h2 className="text-sm font-medium text-gray-700">Payment methods</h2>
          <p className="text-xs text-gray-500">
            Set up how members pay for premium. Changes apply immediately — no redeploy.
          </p>
        </div>

        {/* RAZORPAY */}
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <input
              type="checkbox"
              checked={payment.razorpayEnabled}
              onChange={(e) => setPayment({ ...payment, razorpayEnabled: e.target.checked })}
              className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            Razorpay (instant, card/UPI/netbanking)
          </label>
          {payment.razorpayEnabled && (
            <div className="grid sm:grid-cols-2 gap-3 pl-6">
              <div>
                <label className={labelClass}>Key ID</label>
                <input
                  value={payment.razorpayKeyId}
                  onChange={(e) => setPayment({ ...payment, razorpayKeyId: e.target.value })}
                  placeholder="rzp_live_..."
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Key secret</label>
                <input
                  type="password"
                  value={payment.razorpayKeySecret}
                  onChange={(e) => setPayment({ ...payment, razorpayKeySecret: e.target.value })}
                  placeholder="Leave blank to keep the current one"
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        {/* QR CODE */}
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <input
              type="checkbox"
              checked={payment.qrEnabled}
              onChange={(e) => setPayment({ ...payment, qrEnabled: e.target.checked })}
              className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            QR code (member scans, submits a reference for you to verify)
          </label>
          {payment.qrEnabled && (
            <div className="pl-6 space-y-3">
              <div className="flex items-center gap-3">
                {settings?.payment?.qr?.image && (
                  <img
                    src={fileUrl(settings.payment.qr.image)}
                    alt="Current QR code"
                    className="h-16 w-16 rounded object-contain border border-gray-200"
                  />
                )}
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setQrFile(e.target.files[0])}
                  className="text-sm"
                />
              </div>
              <div>
                <label className={labelClass}>Instructions shown to the member</label>
                <textarea
                  rows={2}
                  value={payment.qrInstructions}
                  onChange={(e) => setPayment({ ...payment, qrInstructions: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        {/* BANK TRANSFER */}
        <div className="space-y-3 border-t border-gray-100 pt-4">
          <label className="flex items-center gap-2 text-sm font-medium text-gray-800">
            <input
              type="checkbox"
              checked={payment.bankEnabled}
              onChange={(e) => setPayment({ ...payment, bankEnabled: e.target.checked })}
              className="rounded border-gray-300 text-brand-500 focus:ring-brand-500"
            />
            Bank transfer (member submits a transaction reference for you to verify)
          </label>
          {payment.bankEnabled && (
            <div className="pl-6 space-y-3">
              <div className="grid sm:grid-cols-2 gap-3">
                <div>
                  <label className={labelClass}>Account holder name</label>
                  <input
                    value={payment.bankAccountName}
                    onChange={(e) => setPayment({ ...payment, bankAccountName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Bank name</label>
                  <input
                    value={payment.bankName}
                    onChange={(e) => setPayment({ ...payment, bankName: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Account number</label>
                  <input
                    value={payment.bankAccountNumber}
                    onChange={(e) => setPayment({ ...payment, bankAccountNumber: e.target.value })}
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>IFSC code</label>
                  <input
                    value={payment.bankIfsc}
                    onChange={(e) => setPayment({ ...payment, bankIfsc: e.target.value })}
                    className={inputClass}
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Instructions shown to the member</label>
                <textarea
                  rows={2}
                  value={payment.bankInstructions}
                  onChange={(e) => setPayment({ ...payment, bankInstructions: e.target.value })}
                  className={inputClass}
                />
              </div>
            </div>
          )}
        </div>

        <button
          type="submit"
          disabled={savingPayment}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingPayment ? "Saving…" : "Save payment methods"}
        </button>
      </form>

      <form onSubmit={saveSms} className="rounded-xl bg-white border border-gray-200 p-4 space-y-3">
        <div>
          <h2 className="text-sm font-medium text-gray-700">SMS / OTP provider</h2>
          <p className="text-xs text-gray-500">
            Who sends the OTP texts for registration and password reset. Pick whichever gateway
            you already have an account with.
          </p>
        </div>

        <div>
          <label className={labelClass}>Provider</label>
          <select
            value={sms.smsProvider}
            onChange={(e) => setSms({ ...sms, smsProvider: e.target.value })}
            className={inputClass}
          >
            <option value="fast2sms">Fast2SMS</option>
            <option value="twilio">Twilio</option>
            <option value="msg91">MSG91</option>
          </select>
        </div>

        {sms.smsProvider === "fast2sms" && (
          <div>
            <label className={labelClass}>Fast2SMS API key</label>
            <input
              type="password"
              value={sms.fast2smsApiKey}
              onChange={(e) => setSms({ ...sms, fast2smsApiKey: e.target.value })}
              placeholder="Leave blank to keep the current one"
              className={inputClass}
            />
          </div>
        )}

        {sms.smsProvider === "twilio" && (
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Account SID</label>
              <input
                value={sms.twilioAccountSid}
                onChange={(e) => setSms({ ...sms, twilioAccountSid: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Auth token</label>
              <input
                type="password"
                value={sms.twilioAuthToken}
                onChange={(e) => setSms({ ...sms, twilioAuthToken: e.target.value })}
                placeholder="Leave blank to keep the current one"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>From number (E.164, e.g. +1415...)</label>
              <input
                value={sms.twilioFromNumber}
                onChange={(e) => setSms({ ...sms, twilioFromNumber: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        )}

        {sms.smsProvider === "msg91" && (
          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Auth key</label>
              <input
                type="password"
                value={sms.msg91AuthKey}
                onChange={(e) => setSms({ ...sms, msg91AuthKey: e.target.value })}
                placeholder="Leave blank to keep the current one"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Sender ID</label>
              <input
                value={sms.msg91SenderId}
                onChange={(e) => setSms({ ...sms, msg91SenderId: e.target.value })}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>DLT template ID</label>
              <input
                value={sms.msg91TemplateId}
                onChange={(e) => setSms({ ...sms, msg91TemplateId: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>
        )}

        <button
          type="submit"
          disabled={savingSms}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingSms ? "Saving…" : "Save SMS settings"}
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
