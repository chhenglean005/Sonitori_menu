import { useEffect, useState } from "react";
import { ArrowRight, ChefHat, Instagram, Leaf, MapPin, Menu as MenuIcon, Phone, Utensils, X } from "lucide-react";
import MenuGrid from "./components/MenuDisplay/MenuGrid.jsx";
import AdminLayout from "./components/AdminDashboard/AdminLayout.jsx";
import LoginForm from "./components/AdminDashboard/LoginForm.jsx";
import { getCurrentUser, login as loginUser, logout as logoutUser } from "./services/api.js";

const navigation = [
  { label: "Menu", href: "#menu" },
  { label: "Find us", href: "#visit" },
];

export default function App() {
  const [view, setView] = useState("menu");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then((currentUser) => {
        if (active && currentUser) {
          setUser(currentUser);
          setView("admin");
        }
      })
      .catch(() => {
        if (active) setSessionError("Could not check your sign-in session. Please try again.");
      })
      .finally(() => {
        if (active) setAuthLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const showMenu = () => {
    setView("menu");
    setMobileMenuOpen(false);
  };

  const handleLogin = async (email, password) => {
    const signedInUser = await loginUser(email, password);
    setUser(signedInUser);
    setSessionError("");
    setView("admin");
  };

  const handleLogout = async () => {
    setSessionError("");
    try {
      await logoutUser();
      setUser(null);
      setView("menu");
      setMobileMenuOpen(false);
    } catch (error) {
      setSessionError(error.response?.data?.message || "Unable to sign out. Please try again.");
    }
  };

  return (
    <div className="min-h-screen text-[#29251f]">
      {view === "admin" && user ? (
        <AdminLayout user={user} sessionError={sessionError} onLogout={handleLogout} />
      ) : view === "login" ? (
        <LoginForm onLogin={handleLogin} onCancel={showMenu} sessionError={sessionError} />
      ) : (
        <main>
          <header className="sticky top-0 z-40 border-b border-[#e9e4d8] bg-[#fbfaf7]/95 backdrop-blur">
            <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8 lg:px-12">
              <a href="#home" className="group flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full border border-[#d9c8a9] text-[#8e744d] transition group-hover:bg-[#f1eadc]">
                  <Utensils size={20} strokeWidth={1.5} />
                </span>
                <span className="flex flex-col">
                  <span className="font-serif text-lg font-semibold leading-tight tracking-tight text-[#29251f] sm:text-xl">Sonitori</span>
                  <span className="mt-0.5 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#8b7654]">Restaurant & Dining</span>
                </span>
              </a>

              <nav aria-label="Main navigation" className="hidden items-center gap-8 lg:flex">
                {navigation.map((item) => (
                  <a key={item.href} href={item.href} className="text-xs font-medium text-[#5f6258] transition hover:text-[#8c7049]">{item.label}</a>
                ))}
              </nav>

              <div className="hidden items-center gap-5 lg:flex">
                <button type="button" onClick={() => { setSessionError(""); setView("login"); }} disabled={authLoading} className="text-xs font-semibold text-[#5f6258] transition hover:text-[#8c7049] disabled:opacity-50">Staff sign in</button>
                <a href="#visit" className="inline-flex items-center gap-2 bg-[#314c3b] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white transition hover:bg-[#263b2e]">
                  Find a table <ArrowRight size={14} />
                </a>
              </div>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
                aria-expanded={mobileMenuOpen}
                className="flex h-10 w-10 items-center justify-center text-[#314c3b] lg:hidden"
              >
                {mobileMenuOpen ? <X size={22} /> : <MenuIcon size={22} />}
              </button>
            </div>
            {mobileMenuOpen && (
              <nav aria-label="Mobile navigation" className="border-t border-[#e9e4d8] bg-[#fbfaf7] px-5 py-4 lg:hidden">
                <div className="mx-auto flex max-w-[1440px] flex-col gap-1">
                  {navigation.map((item) => (
                    <a key={item.href} href={item.href} onClick={() => setMobileMenuOpen(false)} className="px-2 py-3 text-sm text-[#4f554d] hover:text-[#8c7049]">{item.label}</a>
                  ))}
                  <button type="button" onClick={() => { setMobileMenuOpen(false); setSessionError(""); setView("login"); }} disabled={authLoading} className="px-2 py-3 text-left text-sm font-semibold text-[#4f554d] disabled:opacity-50">Staff sign in</button>
                  <a href="#visit" onClick={() => setMobileMenuOpen(false)} className="mt-2 inline-flex items-center justify-center gap-2 bg-[#314c3b] px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] text-white">Find a table <ArrowRight size={14} /></a>
                </div>
              </nav>
            )}
          </header>

          <section id="home" className="relative isolate flex min-h-[590px] scroll-mt-24 items-center overflow-hidden bg-[#26392f] sm:min-h-[680px]">
            <img
              src="https://ak-d.tripcdn.com/images/200v10000000otc0c69D5_W_1280_853_R5.webp?proc=watermark/image_trip1,l_ne,x_16,y_16,w_67,h_16;digimark/t_image,logo_tripbinary;ignoredefaultwm,1A8F"
              alt=""
              aria-hidden="true"
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-[#18221d]/80 via-[#18221d]/50 to-[#18221d]/10" />
            <div className="mx-auto w-full max-w-[1440px] px-5 py-24 sm:px-8 sm:py-32 lg:px-12">
              <div className="max-w-2xl text-white">
                <p className="mb-6 flex items-center gap-3 text-[10px] font-semibold uppercase tracking-[0.25em] text-[#ead8b9]">
                  <span className="h-px w-9 bg-[#d6bd91]" /> Sonitori Kitchen · Phnom Penh
                </p>
                <h1 className="font-serif text-5xl font-medium leading-[1.05] tracking-tight sm:text-6xl lg:text-7xl">
                  Good food.<br className="hidden sm:block" /> Beautifully shared.
                </h1>
                <p className="mt-6 max-w-lg text-sm leading-7 text-white/85 sm:text-base sm:leading-8">
                  Thoughtfully prepared food, generous hospitality, and a welcoming table in the heart of Phnom Penh.
                </p>
                <div className="mt-9 flex flex-wrap items-center gap-4">
                  <a href="#menu" className="inline-flex items-center gap-3 bg-[#e6d3ad] px-6 py-4 text-[10px] font-bold uppercase tracking-[0.16em] text-[#29372e] transition hover:bg-white">
                    Explore our menu <ArrowRight size={15} />
                  </a>
                  <a href="#story" className="px-3 py-3 text-xs font-semibold text-white transition hover:text-[#ead8b9]">Our approach</a>
                </div>
              </div>
            </div>
            <a href="#story" aria-label="Scroll to learn about our kitchen" className="absolute bottom-7 right-6 hidden items-center gap-3 text-[9px] font-semibold uppercase tracking-[0.2em] text-white/80 sm:flex lg:right-12">
              Discover our kitchen <span className="h-px w-10 bg-white/70" />
            </a>
          </section>

          <section id="menu" className="scroll-mt-24 bg-[#fbfaf7] px-5 py-20 sm:px-8 sm:py-28 lg:px-12">
            <div className="mx-auto max-w-[1320px]">
              <div className="mb-10 flex flex-col gap-5 border-b border-[#e6e0d4] pb-8 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
                <div>
                  <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.22em] text-[#9a8159]">Something for every appetite</p>
                  <h2 className="font-serif text-4xl tracking-tight text-[#292f28] sm:text-5xl">The Sonitori menu</h2>
                </div>
                <p className="max-w-md text-sm leading-6 text-[#77736a]">Explore our selection of dishes and drinks, thoughtfully prepared and served with a warm welcome.</p>
              </div>
              <MenuGrid />
            </div>
          </section>

          <footer id="visit" className="scroll-mt-24 bg-[#263b2e] text-[#f7f5f0]">
            <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-12 sm:px-8 md:grid-cols-[1fr_1.2fr_1fr] md:items-start lg:px-12">
              <div>
                <a href="#home" className="font-serif text-3xl font-semibold tracking-tight">Sonitori<span className="text-[#d5a77e]">.</span></a>
                <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-[#d5b987]">Restaurant & Dining</p>
                <p className="mt-4 text-sm leading-6 text-[#c2cbbf]">Thoughtful food and warm hospitality in Phnom Penh.</p>
              </div>
              <div>
                <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#d5a77e]">Visit us</h2>
                <a
                  href="https://www.google.com/maps/place/Sonitori+Boutique+Resort/@11.5450973,104.9230106,17z"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-sm leading-6 text-[#e2e8e1] transition hover:text-white"
                >
                  <MapPin size={17} className="mt-1 shrink-0 text-[#d5a77e]" />
                  <span>Sonitori Boutique Resort<br />Phnom Penh, Cambodia</span>
                </a>
              </div>
              <div className="flex items-start justify-between gap-6">
                <div>
                  <h2 className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-[#d5a77e]">Contact</h2>
                  <div className="flex items-start gap-3 text-sm leading-6 text-[#e2e8e1]">
                    <Phone size={16} className="mt-1 shrink-0 text-[#d5a77e]" />
                    <p className="flex flex-col">
                      <a href="tel:+85517992240" className="transition hover:text-white">017 992 240</a>
                      <a href="tel:+85512929328" className="transition hover:text-white">012 929 328</a>
                    </p>
                  </div>
                </div>
                <a href="https://instagram.com" aria-label="Instagram" className="mt-8 rounded-full border border-[#637968] p-2.5 text-[#e2e8e1] transition hover:bg-[#405b49] hover:text-white"><Instagram size={16} /></a>
              </div>
            </div>
            <div className="border-t border-[#526b59]">
              <p className="mx-auto max-w-[1320px] px-5 py-4 text-xs text-[#b8c5b9] sm:px-8 lg:px-12">© {new Date().getFullYear()} Sonitori Restaurant · Phnom Penh, Cambodia</p>
            </div>
          </footer>
        </main>
      )}
    </div>
  );
}
