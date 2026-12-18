import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { getSettings, updateSettings, fileUrl } from "../../services/adminApi";
import { API_BASE_URL } from "../../services/config.js";
import { useBrand } from "../../hooks/useBrand.js";

const emptyMeta = {
  metaTitle: "",
  metaDescription: "",
  metaKeywords: "",
};

const emptySocial = {
  twitterHandle: "",
};

const emptyTracking = {
  gaId: "",
  gtmId: "",
  fbPixelId: "",
  clarityId: "",
};

const emptyVerification = {
  googleSiteVerification: "",
  bingSiteVerification: "",
  facebookDomainVerification: "",
  pinterestVerification: "",
};

export default function AdminSeo() {
  const brand = useBrand();
  const [settings, setSettings] = useState(null);

  const [meta, setMeta] = useState(emptyMeta);
  const [savingMeta, setSavingMeta] = useState(false);

  const [social, setSocial] = useState(emptySocial);
  const [ogImageFile, setOgImageFile] = useState(null);
  const [savingSocial, setSavingSocial] = useState(false);

  const [tracking, setTracking] = useState(emptyTracking);
  const [savingTracking, setSavingTracking] = useState(false);

  const [verification, setVerification] = useState(emptyVerification);
  const [savingVerification, setSavingVerification] = useState(false);

  const [robotsTxt, setRobotsTxt] = useState("");
  const [savingRobots, setSavingRobots] = useState(false);

  const [sitemapCount, setSitemapCount] = useState(null);

  useEffect(() => {
    getSettings()
      .then((data) => {
        setSettings(data);
        const s = data.seo || {};
        setMeta({
          metaTitle: s.metaTitle || "",
          metaDescription: s.metaDescription || "",
          metaKeywords: s.metaKeywords || "",
        });
        setSocial({ twitterHandle: s.twitterHandle || "" });
        setTracking({
          gaId: s.gaId || "",
          gtmId: s.gtmId || "",
          fbPixelId: s.fbPixelId || "",
          clarityId: s.clarityId || "",
        });
        setVerification({
          googleSiteVerification: s.googleSiteVerification || "",
          bingSiteVerification: s.bingSiteVerification || "",
          facebookDomainVerification: s.facebookDomainVerification || "",
          pinterestVerification: s.pinterestVerification || "",
        });
        setRobotsTxt(s.robotsTxt || "");
      })
      .catch((err) => toast.error(err.message || "Failed to load SEO settings"));

    fetch(`${API_BASE_URL}/sitemap.xml`)
      .then((res) => res.text())
      .then((xml) => setSitemapCount((xml.match(/<loc>/g) || []).length))
      .catch(() => {});
  }, []);

  const applyUpdate = (updated) => {
    setSettings(updated);
    const s = updated.seo || {};
    setMeta({ metaTitle: s.metaTitle || "", metaDescription: s.metaDescription || "", metaKeywords: s.metaKeywords || "" });
    setSocial({ twitterHandle: s.twitterHandle || "" });
    setTracking({ gaId: s.gaId || "", gtmId: s.gtmId || "", fbPixelId: s.fbPixelId || "", clarityId: s.clarityId || "" });
    setVerification({
      googleSiteVerification: s.googleSiteVerification || "",
      bingSiteVerification: s.bingSiteVerification || "",
      facebookDomainVerification: s.facebookDomainVerification || "",
      pinterestVerification: s.pinterestVerification || "",
    });
    setRobotsTxt(s.robotsTxt || "");
  };

  const makeSaveHandler = (fields, setSaving, successMessage, extraFormData) => async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const fd = new FormData();
      Object.entries(fields).forEach(([key, value]) => fd.append(key, value));
      if (extraFormData) extraFormData(fd);
      const updated = await updateSettings(fd);
      applyUpdate(updated);
      toast.success(successMessage);
    } catch (err) {
      toast.error(err.message || "Failed to save");
    } finally {
      setSaving(false);
    }
  };

  const saveMeta = makeSaveHandler(meta, setSavingMeta, "Meta tags updated");
  const saveSocial = makeSaveHandler(social, setSavingSocial, "Social preview updated", (fd) => {
    if (ogImageFile) fd.append("ogImage", ogImageFile);
  });
  const saveTracking = makeSaveHandler(tracking, setSavingTracking, "Tracking updated");
  const saveVerification = makeSaveHandler(verification, setSavingVerification, "Verification codes updated");
  const saveRobots = makeSaveHandler({ robotsTxt }, setSavingRobots, "robots.txt updated");

  const inputClass =
    "w-full rounded-lg border border-gray-300 text-sm p-2 outline-none focus:ring-2 focus:ring-brand-500";
  const labelClass = "block text-xs text-gray-500 mb-1";
  const cardClass = "rounded-xl bg-white border border-gray-200 p-4 space-y-3";

  const siteUrl = brand.siteUrl?.replace(/\/+$/, "") || "";
  const displayUrl = siteUrl.replace(/^https?:\/\//, "");
  const ogImagePreview = ogImageFile
    ? URL.createObjectURL(ogImageFile)
    : settings?.seo?.ogImage
      ? fileUrl(settings.seo.ogImage)
      : null;

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-xl font-semibold text-gray-800">SEO</h1>
        <p className="text-sm text-gray-500 mt-0.5">
          Everything a digital marketing team needs to tune search and social performance — no
          code changes, live immediately.
        </p>
      </div>

      {/* SITE HEALTH OVERVIEW */}
      <div className={cardClass}>
        <h2 className="text-sm font-medium text-gray-700">Site overview</h2>
        <div className="grid sm:grid-cols-3 gap-3 text-sm">
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Sitemap URLs</p>
            <p className="text-lg font-semibold text-gray-800 tabular-nums">
              {sitemapCount ?? "…"}
            </p>
          </div>
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Sitemap URL</p>
            <a
              href={`${siteUrl}/sitemap.xml`}
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:underline break-all text-xs"
            >
              {displayUrl}/sitemap.xml
            </a>
          </div>
          <div className="rounded-lg bg-gray-50 p-3">
            <p className="text-xs text-gray-500">Robots.txt</p>
            <a
              href={`${siteUrl}/robots.txt`}
              target="_blank"
              rel="noreferrer"
              className="text-brand-600 hover:underline break-all text-xs"
            >
              {displayUrl}/robots.txt
            </a>
          </div>
        </div>
      </div>

      {/* CORE META TAGS + LIVE PREVIEW */}
      <form onSubmit={saveMeta} className={cardClass}>
        <div>
          <h2 className="text-sm font-medium text-gray-700">Meta tags</h2>
          <p className="text-xs text-gray-500">
            Default title/description for any page that doesn't set its own (blog posts always
            override these with their own content).
          </p>
        </div>

        <div>
          <label className={labelClass}>Default page title</label>
          <input
            value={meta.metaTitle}
            onChange={(e) => setMeta({ ...meta, metaTitle: e.target.value })}
            maxLength={70}
            className={inputClass}
          />
          <p className="mt-1 text-[11px] text-gray-400">{meta.metaTitle.length}/70 characters</p>
        </div>
        <div>
          <label className={labelClass}>Default meta description</label>
          <textarea
            rows={2}
            value={meta.metaDescription}
            onChange={(e) => setMeta({ ...meta, metaDescription: e.target.value })}
            maxLength={160}
            className={inputClass}
          />
          <p className="mt-1 text-[11px] text-gray-400">
            {meta.metaDescription.length}/160 characters
          </p>
        </div>
        <div>
          <label className={labelClass}>Meta keywords (comma-separated)</label>
          <textarea
            rows={2}
            value={meta.metaKeywords}
            onChange={(e) => setMeta({ ...meta, metaKeywords: e.target.value })}
            className={inputClass}
          />
        </div>

        {/* Google SERP preview */}
        <div>
          <p className={labelClass}>Google search preview</p>
          <div className="rounded-lg border border-gray-200 p-3 bg-white">
            <p className="text-[13px] text-gray-700">{displayUrl}</p>
            <p className="text-[#1a0dab] text-lg leading-snug truncate">
              {meta.metaTitle || "Your page title"}
            </p>
            <p className="text-sm text-gray-600 line-clamp-2">
              {meta.metaDescription || "Your meta description will appear here."}
            </p>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingMeta}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingMeta ? "Saving…" : "Save meta tags"}
        </button>
      </form>

      {/* SOCIAL PREVIEW */}
      <form onSubmit={saveSocial} className={cardClass}>
        <div>
          <h2 className="text-sm font-medium text-gray-700">Social sharing preview</h2>
          <p className="text-xs text-gray-500">
            What shows up when this site is shared on WhatsApp, Facebook, Twitter/X, LinkedIn.
          </p>
        </div>

        <div>
          <label className={labelClass}>Share image (recommended 1200×630px)</label>
          <div className="flex items-center gap-3">
            {ogImagePreview && (
              <img
                src={ogImagePreview}
                alt="Share preview"
                className="h-16 w-28 rounded object-cover border border-gray-200"
              />
            )}
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setOgImageFile(e.target.files[0])}
              className="text-sm"
            />
          </div>
        </div>
        <div>
          <label className={labelClass}>Twitter/X handle</label>
          <input
            value={social.twitterHandle}
            onChange={(e) => setSocial({ ...social, twitterHandle: e.target.value })}
            placeholder="@royalmatrimony"
            className={inputClass}
          />
        </div>

        {/* Social card preview */}
        <div>
          <p className={labelClass}>Share card preview</p>
          <div className="rounded-lg border border-gray-200 overflow-hidden max-w-sm">
            {ogImagePreview ? (
              <img src={ogImagePreview} alt="" className="w-full h-40 object-cover" />
            ) : (
              <div className="w-full h-40 bg-gray-100 flex items-center justify-center text-xs text-gray-400">
                No image set
              </div>
            )}
            <div className="p-2.5 bg-gray-50">
              <p className="text-[11px] uppercase text-gray-400">{displayUrl}</p>
              <p className="text-sm font-medium text-gray-800 truncate">
                {meta.metaTitle || "Your page title"}
              </p>
              <p className="text-xs text-gray-500 line-clamp-2">{meta.metaDescription}</p>
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingSocial}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingSocial ? "Saving…" : "Save social preview"}
        </button>
      </form>

      {/* ANALYTICS & TRACKING */}
      <form onSubmit={saveTracking} className={cardClass}>
        <div>
          <h2 className="text-sm font-medium text-gray-700">Analytics &amp; tracking</h2>
          <p className="text-xs text-gray-500">
            Each is optional and only loads on the site when its field here is filled in.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Google Analytics 4 (measurement ID)</label>
            <input
              value={tracking.gaId}
              onChange={(e) => setTracking({ ...tracking, gaId: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Google Tag Manager (container ID)</label>
            <input
              value={tracking.gtmId}
              onChange={(e) => setTracking({ ...tracking, gtmId: e.target.value })}
              placeholder="GTM-XXXXXXX"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Meta/Facebook Pixel ID</label>
            <input
              value={tracking.fbPixelId}
              onChange={(e) => setTracking({ ...tracking, fbPixelId: e.target.value })}
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Microsoft Clarity project ID</label>
            <input
              value={tracking.clarityId}
              onChange={(e) => setTracking({ ...tracking, clarityId: e.target.value })}
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingTracking}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingTracking ? "Saving…" : "Save tracking"}
        </button>
      </form>

      {/* SITE VERIFICATION */}
      <form onSubmit={saveVerification} className={cardClass}>
        <div>
          <h2 className="text-sm font-medium text-gray-700">Site verification</h2>
          <p className="text-xs text-gray-500">
            Proves domain ownership to each platform. Get these codes from each platform's own
            verification screen (HTML tag method) and paste just the content value here.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>Google Search Console</label>
            <input
              value={verification.googleSiteVerification}
              onChange={(e) =>
                setVerification({ ...verification, googleSiteVerification: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Bing Webmaster Tools</label>
            <input
              value={verification.bingSiteVerification}
              onChange={(e) =>
                setVerification({ ...verification, bingSiteVerification: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Facebook domain verification</label>
            <input
              value={verification.facebookDomainVerification}
              onChange={(e) =>
                setVerification({ ...verification, facebookDomainVerification: e.target.value })
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Pinterest domain verification</label>
            <input
              value={verification.pinterestVerification}
              onChange={(e) =>
                setVerification({ ...verification, pinterestVerification: e.target.value })
              }
              className={inputClass}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={savingVerification}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingVerification ? "Saving…" : "Save verification codes"}
        </button>
      </form>

      {/* ROBOTS.TXT */}
      <form onSubmit={saveRobots} className={cardClass}>
        <div>
          <h2 className="text-sm font-medium text-gray-700">robots.txt</h2>
          <p className="text-xs text-gray-500">
            Controls what search engines are allowed to crawl. The sitemap line is added
            automatically — no need to include it here.
          </p>
        </div>
        <textarea
          rows={12}
          value={robotsTxt}
          onChange={(e) => setRobotsTxt(e.target.value)}
          spellCheck={false}
          className={`${inputClass} font-mono text-xs`}
        />
        <button
          type="submit"
          disabled={savingRobots}
          className="rounded-lg bg-brand-500 hover:bg-brand-600 text-white text-sm px-4 py-2 disabled:opacity-60"
        >
          {savingRobots ? "Saving…" : "Save robots.txt"}
        </button>
      </form>
    </div>
  );
}
