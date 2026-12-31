import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Lock,
  HeartHandshake,
  Headset,
  Smartphone,
  Sparkles,
  UserPlus,
  Search,
  MessageCircle,
  Menu,
  X,
} from "lucide-react";
import { getStories } from "../services/storyApi";
import { IMAGE_BASE_URL } from "../services/config";
import { PLACEHOLDER_IMAGE } from "../../utils/placeholder.js";
import { useBrand } from "../hooks/useBrand.js";
import BrandMark from "../components/BrandMark.jsx";
import WeddingBackground from "../components/WeddingBackground";
import CoupleBackdrop from "../components/CoupleBackdrop";
import garlandCouple from "../assets/garland-couple.jpg";

const imageUrl = (path) => {
  if (!path) return PLACEHOLDER_IMAGE;
  const cleanPath = path.replace(/^\/+/, "");
  return `${IMAGE_BASE_URL}/${cleanPath}`;
};

const STEPS = [
  {
    icon: UserPlus,
    title: "Create Your Profile",
    desc: "Sign up free and tell us about yourself, your family, and what you're looking for in a life partner.",
  },
  {
    icon: Search,
    title: "Discover Matches",
    desc: "Browse verified profiles handpicked to your preferences — caste, location, education, and more.",
  },
  {
    icon: MessageCircle,
    title: "Connect & Begin Forever",
    desc: "Chat securely, express interest, and take the next step towards a happy married life.",
  },
];

const FEATURES = [
  { icon: ShieldCheck, title: "Verified Profiles", desc: "Every profile is reviewed so you only meet genuine, serious members." },
  { icon: Lock, title: "Privacy First", desc: "Your contact details and photos stay protected until you choose to share them." },
  { icon: Smartphone, title: "Mobile Verified", desc: "OTP-verified mobile numbers keep fake and duplicate accounts out." },
  { icon: HeartHandshake, title: "Trusted Matchmaking", desc: "Thoughtful matching built around family values, not just swipes." },
  { icon: Headset, title: "Dedicated Support", desc: "A real support team is here to help at every step of your journey." },
  { icon: Sparkles, title: "Success Stories", desc: "Thousands of happy couples found each other right here." },
];

export default function Landing() {
  const brand = useBrand();
  const navigate = useNavigate();
  const [stories, setStories] = useState([]);
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    if (localStorage.getItem("token")) {
      navigate("/dashboard", { replace: true });
    }
  }, [navigate]);

  useEffect(() => {
    (async () => {
      try {
        const data = await getStories();
        setStories((data || []).slice(0, 3));
      } catch {
        // A public landing page should never surface an error toast for an
        // optional teaser section — just render without it.
      }
    })();
  }, []);

  const year = new Date().getFullYear();

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* NAV */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <BrandMark className="h-10" />

          <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-gray-600">
            <a href="#how-it-works" className="hover:text-brand-600">How It Works</a>
            <a href="#why-us" className="hover:text-brand-600">Why Us</a>
            <Link to="/success-stories" className="hover:text-brand-600">Success Stories</Link>
            <Link to="/blog" className="hover:text-brand-600">Blog</Link>
          </nav>

          <div className="hidden md:flex items-center gap-3">
            <Link to="/login" className="text-sm font-semibold text-gray-700 hover:text-brand-600 px-4 py-2">
              Login
            </Link>
            <Link
              to="/register"
              className="text-sm font-semibold text-white bg-brand-500 hover:bg-brand-600 px-5 py-2.5 rounded-lg shadow-md transition-all active:scale-[0.98]"
            >
              Get Started Free
            </Link>
          </div>

          <button
            type="button"
            onClick={() => setNavOpen((v) => !v)}
            className="md:hidden text-gray-700"
            aria-label="Toggle menu"
          >
            {navOpen ? <X size={26} /> : <Menu size={26} />}
          </button>
        </div>

        {navOpen && (
          <div className="md:hidden border-t border-gray-100 bg-white px-4 py-4 space-y-3">
            <a href="#how-it-works" onClick={() => setNavOpen(false)} className="block text-gray-700 font-medium">How It Works</a>
            <a href="#why-us" onClick={() => setNavOpen(false)} className="block text-gray-700 font-medium">Why Us</a>
            <Link to="/success-stories" onClick={() => setNavOpen(false)} className="block text-gray-700 font-medium">Success Stories</Link>
            <Link to="/blog" onClick={() => setNavOpen(false)} className="block text-gray-700 font-medium">Blog</Link>
            <div className="flex gap-3 pt-2">
              <Link
                to="/login"
                onClick={() => setNavOpen(false)}
                className="flex-1 text-center text-sm font-semibold text-brand-600 border border-brand-500 px-4 py-2.5 rounded-lg"
              >
                Login
              </Link>
              <Link
                to="/register"
                onClick={() => setNavOpen(false)}
                className="flex-1 text-center text-sm font-semibold text-white bg-brand-500 px-4 py-2.5 rounded-lg"
              >
                Get Started
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* HERO */}
      <section className="relative overflow-hidden">
        <CoupleBackdrop image={garlandCouple} opacity={0.18} />
        <WeddingBackground density="light" />

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 py-20 md:py-28 text-center">
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-brand-600">
            {brand.tagline || "Verified & trusted matchmaking"}
          </p>

          <h1 className="mt-4 text-4xl sm:text-5xl md:text-6xl font-bold text-gray-900 leading-tight">
            Find Your Perfect <br className="hidden sm:block" />
            <span className="text-gold-500">Life Partner</span> with {brand.name}
          </h1>

          <p className="mt-6 max-w-2xl mx-auto text-lg text-gray-600">
            Join thousands of families who trust {brand.name} for secure, verified, and
            genuine matchmaking — built around privacy and real family values.
          </p>

          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              to="/register"
              className="w-full sm:w-auto text-base font-semibold text-white bg-brand-500 hover:bg-brand-600 px-8 py-3.5 rounded-xl shadow-lg transition-all active:scale-[0.98]"
            >
              Create Free Profile
            </Link>
            <Link
              to="/login"
              className="w-full sm:w-auto text-base font-semibold text-brand-700 bg-white border-2 border-brand-500 hover:bg-brand-50 px-8 py-3.5 rounded-xl transition-all active:scale-[0.98]"
            >
              Already a Member? Login
            </Link>
          </div>

          <div className="mt-16 grid grid-cols-3 gap-4 sm:gap-8 max-w-xl mx-auto">
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-brand-700">100%</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Verified Profiles</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-brand-700">10M+</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Happy Matches</p>
            </div>
            <div>
              <p className="text-2xl sm:text-3xl font-bold text-brand-700">Privacy</p>
              <p className="text-xs sm:text-sm text-gray-500 mt-1">Our Priority</p>
            </div>
          </div>
        </div>
      </section>

      {/*
        Everything from here down sits in its own stacking context
        (relative z-10) so it reliably paints over the hero's fixed,
        positioned decorative backdrop — a plain "later in the DOM" section
        does NOT automatically occlude a position:fixed sibling, regardless
        of background color, so without this the backdrop bleeds through
        every section all the way to the footer.
      */}
      <div className="relative z-10 bg-white">

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="py-20 md:py-28 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">How It Works</h2>
            <p className="mt-3 text-gray-600">Three simple steps to start your journey towards forever.</p>
          </div>

          <div className="mt-14 grid sm:grid-cols-3 gap-8">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="relative bg-white rounded-2xl p-8 shadow-sm border border-gray-100 text-center">
                  <div className="mx-auto w-14 h-14 rounded-full bg-brand-50 text-brand-600 flex items-center justify-center">
                    <Icon size={28} />
                  </div>
                  <p className="mt-4 text-xs font-bold text-gold-600 tracking-widest">STEP {i + 1}</p>
                  <h3 className="mt-2 text-lg font-bold text-gray-900">{step.title}</h3>
                  <p className="mt-2 text-sm text-gray-600 leading-6">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section id="why-us" className="py-20 md:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Why Choose {brand.name}</h2>
            <p className="mt-3 text-gray-600">Everything you need for a safe, genuine matchmaking experience.</p>
          </div>

          <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="flex gap-4 p-6 rounded-2xl hover:bg-gray-50 transition-colors">
                  <div className="shrink-0 w-12 h-12 rounded-xl bg-brand-500 text-white flex items-center justify-center">
                    <Icon size={22} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">{f.title}</h3>
                    <p className="mt-1 text-sm text-gray-600 leading-6">{f.desc}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* SUCCESS STORIES TEASER */}
      {stories.length > 0 && (
        <section className="py-20 md:py-28 bg-gray-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6">
            <div className="text-center max-w-2xl mx-auto">
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900">Real Couples, Real Stories</h2>
              <p className="mt-3 text-gray-600">Love stories that began right here on {brand.name}.</p>
            </div>

            <div className="mt-14 grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {stories.map((s) => (
                <div key={s._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
                  <img
                    src={imageUrl(s.photo)}
                    alt={s.coupleNames}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-5">
                    <h3 className="font-bold text-gray-900">{s.coupleNames}</h3>
                    <p className="mt-2 text-sm text-gray-600 leading-6 line-clamp-3 whitespace-pre-wrap">
                      {s.story}
                    </p>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-10 text-center">
              <Link to="/success-stories" className="text-sm font-semibold text-brand-600 hover:underline">
                Read More Success Stories →
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* CTA BANNER */}
      <section className="bg-brand-700 py-16 md:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white">Ready to Find Your Soulmate?</h2>
          <p className="mt-4 text-white/80">
            Create your free profile today and take the first step towards a happy married life.
          </p>
          <Link
            to="/register"
            className="mt-8 inline-block text-base font-semibold text-brand-700 bg-white hover:bg-gray-100 px-8 py-3.5 rounded-xl shadow-lg transition-all active:scale-[0.98]"
          >
            Join {brand.name} Free
          </Link>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-gray-900 text-gray-400 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 grid sm:grid-cols-2 lg:grid-cols-4 gap-10">
          <div>
            <div className="inline-block bg-white/95 rounded-lg px-3 py-1.5">
              <BrandMark className="h-9" />
            </div>
            <p className="mt-4 text-sm leading-6">{brand.tagline}</p>
            {brand.address && <p className="mt-4 text-sm leading-6">{brand.address}</p>}
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Company</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/about-us" className="hover:text-white">About Us</Link></li>
              <li><Link to="/contact-us" className="hover:text-white">Contact Us</Link></li>
              <li><Link to="/blog" className="hover:text-white">Blog</Link></li>
              <li><Link to="/success-stories" className="hover:text-white">Success Stories</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Support</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/help-center" className="hover:text-white">Help Center</Link></li>
              <li><Link to="/email-support" className="hover:text-white">Email Support</Link></li>
              {brand.supportPhone && <li>{brand.supportPhone}</li>}
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold mb-4">Legal</h4>
            <ul className="space-y-3 text-sm">
              <li><Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link></li>
              <li><Link to="/terms-conditions" className="hover:text-white">Terms &amp; Conditions</Link></li>
              <li><Link to="/refund-policy" className="hover:text-white">Refund Policy</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 text-center text-xs">
          © {year} {brand.name}. All rights reserved.
        </div>
      </footer>
      </div>
    </div>
  );
}
