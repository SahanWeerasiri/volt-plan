import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useAsgardioAuth } from "../context/AsgardioAuthContext";
import { BarChart3, Leaf, Zap, Shield, Globe, Share2 } from "lucide-react";

const platformHighlights = [
  {
    icon: BarChart3,
    title: "TCO Engine",
    desc: "Model total cost of ownership, compare ICE versus EV fleets, and understand where savings come from before you commit.",
  },
  {
    icon: Leaf,
    title: "ESG Reporter",
    desc: "Track emissions, compliance, and sustainability gains with structured reporting that matches enterprise workflows.",
  },
  {
    icon: Zap,
    title: "Route Simulator",
    desc: "Simulate routes, charging cycles, and depot constraints to validate operational efficiency before rollout.",
  },
  {
    icon: Share2,
    title: "Fleet Matchmaker",
    desc: "Match the right vehicle to the right duty cycle so your rollout plan aligns with real fleet requirements.",
  },
];

const vehicles = [
  {
    img: "/landing/vehicle-1.jpg",
    name: "BYD T5D",
    tag: "Urban Delivery",
    spec: "4.5T Payload | Rigid Truck",
  },
  {
    img: "/landing/vehicle-2.jpg",
    name: "BYD K9",
    tag: "Municipal",
    spec: "Electric Transit Bus",
  },
  {
    img: "/landing/vehicle-3.jpg",
    name: "BYD 8TT",
    tag: "Long Haul",
    spec: "Class 8 Tractor",
  },
  {
    img: "/landing/vehicle-4.jpg",
    name: "BYD ECB25",
    tag: "Intralogistics",
    spec: "Electric Forklift 2.5T",
  },
];

export const LandingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuthStore();
  const { login } = useAsgardioAuth();
  const activeSection = location.hash || "#modules";

  const [frameIndex, setFrameIndex] = useState(1);
  const totalFrames = 62;

  useEffect(() => {
    // Preload images
    for (let i = 1; i <= totalFrames; i++) {
      const img = new Image();
      img.src = `/landing/hero-frames/frame-${i.toString().padStart(3, "0")}.jpg`;
    }

    let ticking = false;
    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const scrollY = window.scrollY;
          const maxScroll =
            document.documentElement.scrollHeight - window.innerHeight;
          const progress =
            maxScroll > 0 ? Math.min(Math.max(scrollY / maxScroll, 0), 1) : 0;
          const currentFrame = Math.max(
            1,
            Math.min(totalFrames, Math.ceil(progress * totalFrames)),
          );
          setFrameIndex(currentFrame);
          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const isReturningFromAuth = new URLSearchParams(location.search).has("code");

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  if (
    isReturningFromAuth ||
    (loading && (user || sessionStorage.getItem("portal_user")))
  ) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0C4A6E]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-12 w-12 animate-spin rounded-full border-b-2 border-[#0EA5E9]" />
          <p className="font-medium text-white">Signing you in...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative min-h-screen overflow-x-hidden text-white">
      {/* FIXED BACKGROUND ANIMATION */}
      <div className="fixed inset-0 -z-10 bg-[#0C4A6E]">
        <img
          src={`/landing/hero-frames/frame-${frameIndex.toString().padStart(3, "0")}.jpg`}
          alt="Fleet Animation Sequence"
          className="absolute inset-0 h-full w-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-[#0C4A6E]/80 mix-blend-multiply" />
      </div>

      <style>
        {`
          .perspective {
            perspective: 1500px;
          }
          .card-3d-hover {
            transition: transform 0.6s cubic-bezier(0.23, 1, 0.32, 1), box-shadow 0.6s cubic-bezier(0.23, 1, 0.32, 1);
          }
          .card-3d-hover:hover {
            transform: translateY(-10px) scale(1.02);
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
          }
        `}
      </style>

      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-white/10 bg-white/5 backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-[1700px] items-center justify-between px-5 py-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-7 lg:gap-12">
            <span className="text-xl font-bold tracking-tight text-white">
              Volt-Plan
            </span>
            <div className="hidden items-center gap-6 text-sm font-semibold text-slate-300 md:flex lg:gap-8">
              {[
                ["#modules", "Modules"],
                ["#vehicles", "Vehicles"],
                ["#partnership", "Partnership"],
                ["#contact", "Contact"],
              ].map(([href, label]) => (
                <a
                  key={href}
                  href={href}
                  className={`border-b-2 pb-1 transition-all ${
                    activeSection === href
                      ? "border-[#0EA5E9] text-white"
                      : "border-transparent hover:border-[#38BDF8] hover:text-white"
                  }`}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
          <button
            onClick={login}
            className="rounded-full bg-white/10 px-6 py-2.5 text-sm font-bold text-white shadow-sm ring-1 ring-white/30 backdrop-blur-md transition-all hover:bg-white/20"
          >
            Login
          </button>
        </div>
      </nav>

      <main className="pt-24 pb-16">
        {/* HERO SECTION */}
        <section className="relative flex min-h-[90vh] items-center pt-12 lg:pt-20">
          <div className="mx-auto w-full max-w-[1700px] px-4 sm:px-6 lg:px-10">
            <div className="max-w-2xl z-20">
              <span className="inline-flex items-center rounded-full border border-[#0EA5E9]/50 bg-[#0EA5E9]/20 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-[#38BDF8] backdrop-blur-md">
                Next-Gen Fleet Intelligence
              </span>
              <h1 className="mt-8 text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl lg:text-7xl">
                Powering the <span className="text-[#38BDF8]">Future</span> of
                Your Fleet
              </h1>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-[#BAE6FD] sm:text-xl">
                Accelerate your transition to sustainable transport with
                industrial-grade analytics, precise TCO modeling, and 3D
                simulation tools.
              </p>

              <div className="mt-10 flex flex-wrap gap-4">
                <button
                  onClick={login}
                  className="rounded-full bg-gradient-to-r from-[#F97316] to-[#fb923c] px-8 py-4 text-base font-bold text-white shadow-[0_10px_30px_rgba(249,115,22,0.3)] transition-transform hover:scale-105"
                >
                  Sign in with Asgardeo
                </button>
                {/* <button className="rounded-full bg-white/10 px-8 py-4 text-base font-bold text-white shadow-sm ring-1 ring-white/30 backdrop-blur-md transition-all hover:bg-white/20">
                  View Demo
                </button> */}
              </div>

              <div className="mt-16 grid grid-cols-3 gap-6 border-t border-white/20 pt-8">
                {[
                  ["32%", "Avg cost reduction"],
                  ["150k+", "Vehicles modeled"],
                  ["24/7", "Fleet visibility"],
                ].map(([value, label]) => (
                  <div key={label}>
                    <div className="text-3xl font-extrabold text-white">
                      {value}
                    </div>
                    <div className="mt-1 text-sm font-semibold text-[#BAE6FD]">
                      {label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* PLATFORM HIGHLIGHTS */}
        <section
          id="modules"
          className="relative z-20 mt-16 bg-white/5 backdrop-blur-xl border-y border-white/10 py-24 shadow-2xl"
        >
          <div className="mx-auto max-w-[1700px] px-4 text-center sm:px-6 lg:px-10">
            <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Platform Modules
            </h2>
            <p className="mt-4 text-lg font-medium text-[#BAE6FD]">
              The tools you use after login, presented here so the public site
              matches the actual application experience.
            </p>
            <div className="mt-16 grid gap-8 md:grid-cols-2 xl:grid-cols-4">
              {platformHighlights.map((item, i) => (
                <div
                  key={item.title}
                  className="card-3d-hover group rounded-3xl border border-white/10 bg-white/5 p-8 text-left backdrop-blur-md"
                >
                  <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-[#38BDF8] transition-transform duration-300 group-hover:scale-110 group-hover:bg-[#0EA5E9] group-hover:text-white">
                    <item.icon size={24} />
                  </div>
                  <h3 className="text-xl font-bold text-white">{item.title}</h3>
                  <p className="mt-3 text-base leading-relaxed text-[#BAE6FD]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* VEHICLES SECTION */}
        <section id="vehicles" className="py-24 relative z-20">
          <div className="mx-auto max-w-[1700px] px-4 sm:px-6 lg:px-10">
            <div className="mb-12 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-4xl font-extrabold tracking-tight text-white">
                  Featured Models
                </h2>
                <p className="mt-3 text-lg font-medium text-[#BAE6FD]">
                  Precision-engineered for the modern supply chain.
                </p>
              </div>
            </div>

            <div className="perspective grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
              {vehicles.map((vehicle, i) => (
                <div
                  key={vehicle.name}
                  className="card-3d-hover group flex h-[400px] flex-col overflow-hidden rounded-3xl bg-[#022859]/60 backdrop-blur-md border border-white/10 shadow-[0_20px_40px_rgba(0,0,0,0.3)]"
                >
                  <div className="relative h-56 overflow-hidden bg-white/5">
                    <img
                      src={vehicle.img}
                      alt={vehicle.name}
                      className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110 mix-blend-luminosity opacity-80 group-hover:opacity-100 group-hover:mix-blend-normal"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-60 transition-opacity duration-300 group-hover:opacity-100" />
                  </div>
                  <div className="flex flex-grow flex-col p-6">
                    <div className="mb-3 flex items-center justify-between gap-3">
                      <h3 className="text-xl font-bold text-white">
                        {vehicle.name}
                      </h3>
                      <span className="rounded-full bg-[#0EA5E9]/20 border border-[#0EA5E9]/50 px-3 py-1 text-xs font-bold text-[#38BDF8]">
                        {vehicle.tag}
                      </span>
                    </div>
                    <p className="font-medium text-[#BAE6FD]">{vehicle.spec}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* PARTNERSHIP SECTION */}
        <section
          id="partnership"
          className="relative z-20 bg-white/5 py-24 backdrop-blur-xl border-y border-white/10 shadow-2xl"
        >
          <div className="mx-auto max-w-[1700px] px-4 sm:px-6 lg:px-10">
            <div className="perspective">
              <div className="overflow-hidden rounded-[2.5rem] bg-black/20 shadow-2xl border border-white/20 backdrop-blur-2xl">
                <div className="grid xl:grid-cols-[1fr_1fr]">
                  <div className="p-10 sm:p-16 lg:p-20">
                    <div className="flex flex-wrap items-center gap-4">
                      <span className="rounded-full bg-white/10 px-5 py-2 text-sm font-bold text-white backdrop-blur-md border border-white/30">
                        JKH CG Auto
                      </span>
                      <span className="text-white/50">✕</span>
                      <span className="rounded-full bg-[#0EA5E9] px-5 py-2 text-sm font-bold text-white shadow-[0_0_15px_rgba(14,165,233,0.5)]">
                        BYD
                      </span>
                    </div>

                    <h3 className="mt-8 text-4xl font-extrabold leading-tight text-white sm:text-5xl">
                      Heritage meets Innovation
                    </h3>
                    <p className="mt-6 text-lg leading-relaxed text-[#BAE6FD]">
                      JKH CG Auto brings decades of operational excellence,
                      fused with BYD's global leadership in electric drivetrain
                      technology. Volt-Plan is the intelligence layer making
                      this actionable.
                    </p>

                    <div className="mt-12 grid gap-6 md:grid-cols-2">
                      <div className="rounded-2xl bg-white/5 p-6 backdrop-blur-md border border-white/10 transition-colors hover:bg-white/10">
                        <div className="flex items-center gap-3 text-sm font-bold text-white">
                          <Shield size={20} className="text-[#38BDF8]" />
                          Official Partner
                        </div>
                        <p className="mt-3 text-sm leading-relaxed text-[#BAE6FD]">
                          Verified BYD Fleet Solutions partner for commercial
                          electrification.
                        </p>
                      </div>
                      <div className="rounded-2xl bg-white/5 p-6 backdrop-blur-md border border-white/10 transition-colors hover:bg-white/10">
                        <div className="text-4xl font-extrabold text-white">
                          150k+
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-[#BAE6FD]">
                          Commercial EVs powered across global fleet operations.
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="relative h-full min-h-[400px] w-full overflow-hidden">
                    <img
                      src="/landing/collage-person.jpg"
                      alt="Operations"
                      className="absolute inset-0 h-full w-full object-cover opacity-60 mix-blend-luminosity"
                    />
                    <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent" />

                    {/* Floating Info Box */}
                    <div className="absolute bottom-10 right-10 z-10 w-64 rounded-2xl bg-white/10 p-6 backdrop-blur-xl border border-white/20 shadow-2xl">
                      <div className="text-xs font-bold uppercase tracking-widest text-[#BAE6FD]">
                        Operational Uptime
                      </div>
                      <div className="mt-2 text-5xl font-extrabold text-white">
                        99.8%
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA SECTION */}
        <section id="contact" className="py-24 text-center relative z-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
              Ready to Electrify?
            </h2>
            <p className="mt-6 text-xl font-medium text-[#BAE6FD]">
              Join leading fleet managers using Volt-Plan to reduce costs and
              future-proof logistics.
            </p>
            <button
              onClick={login}
              className="mt-10 rounded-full bg-gradient-to-r from-[#F97316] to-[#fb923c] px-10 py-5 text-lg font-bold text-white shadow-[0_15px_35px_rgba(249,115,22,0.3)] transition-transform hover:scale-105"
            >
              Start Your Journey
            </button>
          </div>
        </section>
      </main>

      <footer className="relative z-20 bg-black/40 backdrop-blur-2xl border-t border-white/10 pt-16 pb-8 text-[#BAE6FD]">
        <div className="mx-auto max-w-[1700px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-12 border-b border-white/10 pb-12 md:grid-cols-[2fr_1fr_1fr]">
            <div>
              <div className="text-2xl font-extrabold text-white">
                Volt-Plan
              </div>
              <p className="mt-4 max-w-sm text-base font-medium">
                The intelligence layer for large-scale fleet electrification,
                built in partnership with JKH CG Auto and BYD.
              </p>
            </div>
            <div>
              <h5 className="text-sm font-bold uppercase tracking-widest text-white">
                Platform
              </h5>
              <ul className="mt-6 space-y-4 font-medium">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    TCO Engine
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    ESG Reporter
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Fleet Match
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h5 className="text-sm font-bold uppercase tracking-widest text-white">
                Legal
              </h5>
              <ul className="mt-6 space-y-4 font-medium">
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    Terms of Service
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white transition-colors">
                    API Documentation
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-6 pt-8 md:flex-row font-medium">
            <span>
              © 2026 Volt Plan BTO. Industrial Intelligence for Fleet
              Decarbonization.
            </span>
            <div className="flex items-center gap-4">
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#0EA5E9]"
              >
                <Globe size={18} />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#0EA5E9]"
              >
                <Shield size={18} />
              </a>
              <a
                href="#"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-[#0EA5E9]"
              >
                <Share2 size={18} />
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
