import { useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "../store/authStore";
import { useAsgardioAuth } from "../context/AsgardioAuthContext";
import { BarChart3, Leaf, Zap, Shield, Globe, Share2 } from "lucide-react";

export const LandingPage = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, loading } = useAuthStore();
  const { login } = useAsgardioAuth();
  const activeSection = location.hash || "#platform";

  // Detect if we just came back from Asgardeo (OAuth redirect with code param)
  const isReturningFromAuth = new URLSearchParams(location.search).has("code");

  useEffect(() => {
    if (!loading && user) {
      navigate("/dashboard", { replace: true });
    }
  }, [user, loading, navigate]);

  // Show loading spinner while processing auth callback or while loading
  if (isReturningFromAuth || (loading && (user || sessionStorage.getItem("portal_user")))) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#f5f7fb]">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#022859]"></div>
          <p className="text-slate-600 font-medium">Signing you in...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f5f7fb] text-[#0b1426]">
      {/* Navbar */}
      <nav className="fixed left-0 right-0 top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-md">
        <div className="flex w-full items-center justify-between px-5 py-4 sm:px-6 lg:px-10">
          <div className="flex items-center gap-7 lg:gap-12">
            <span className="text-base font-semibold tracking-wide text-[#0b1426]">
              Volt-Plan
            </span>
            <div className="hidden items-center gap-6 text-sm font-medium text-slate-500 md:flex lg:gap-8">
              <a
                href="#platform"
                className={`border-b-2 pb-1 transition-colors ${
                  activeSection === "#platform"
                    ? "border-[#0b3a7a] text-[#0b1426]"
                    : "border-transparent hover:border-slate-300 hover:text-[#0b1426]"
                }`}
              >
                Platform
              </a>
              <a
                href="#vehicles"
                className={`border-b-2 pb-1 transition-colors ${
                  activeSection === "#vehicles"
                    ? "border-[#0b3a7a] text-[#0b1426]"
                    : "border-transparent hover:border-slate-300 hover:text-[#0b1426]"
                }`}
              >
                Vehicles
              </a>
              <a
                href="#partnership"
                className={`border-b-2 pb-1 transition-colors ${
                  activeSection === "#partnership"
                    ? "border-[#0b3a7a] text-[#0b1426]"
                    : "border-transparent hover:border-slate-300 hover:text-[#0b1426]"
                }`}
              >
                Partnership
              </a>
              <a
                href="#contact"
                className={`border-b-2 pb-1 transition-colors ${
                  activeSection === "#contact"
                    ? "border-[#0b3a7a] text-[#0b1426]"
                    : "border-transparent hover:border-slate-300 hover:text-[#0b1426]"
                }`}
              >
                Contact
              </a>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <button
              onClick={login}
              className="rounded-md border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 transition-colors hover:border-slate-300 hover:text-[#0b1426]"
            >
              Login
            </button>
          </div>
        </div>
      </nav>

      <main className="pt-16">
        {/* Hero Section */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0">
            <img
              src="/landing/hero-bg.jpg"
              alt="Fleet charging"
              className="h-full w-full object-cover object-center opacity-100"
            />
            <div className="absolute inset-0 bg-[linear-gradient(to_right,rgba(245,247,251,0.90)_0%,rgba(245,247,251,0.88)_14%,rgba(245,247,251,0.84)_24%,rgba(245,247,251,0.78)_34%,rgba(245,247,251,0.68)_44%,rgba(245,247,251,0.54)_56%,rgba(245,247,251,0.38)_68%,rgba(245,247,251,0.22)_80%,rgba(245,247,251,0.12)_92%,rgba(245,247,251,0.08)_100%)]" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(28,203,240,0.18),transparent_35%),radial-gradient(circle_at_bottom_right,rgba(2,40,89,0.18),transparent_30%)]" />
          </div>

          <div className="relative z-10 mx-auto grid min-h-[72vh] w-full max-w-[1700px] items-center gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[1.18fr_0.82fr] lg:px-8 lg:py-12">
            <div className="flex flex-col items-start lg:pl-2">
              <span className="inline-flex items-center rounded-full bg-[#18b3db] px-3 py-1 text-[9px] font-semibold uppercase tracking-[0.16em] text-white">
                Electrifying Commercial Fleets
              </span>
              <h1 className="font-hanken mt-6 max-w-3xl text-5xl font-bold leading-tight text-[#0b1426] sm:text-6xl lg:text-7xl">
                Powering the Future of Your
                <br />
                Fleet
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-700 sm:text-lg">
                Accelerate your transition to sustainable transport with
                industrial-grade analytics, precise TCO modeling, and BYD&apos;s
                world-leading commercial EV technology.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <button
                  onClick={login}
                  className="rounded-lg bg-[#022859] px-5 py-2.5 text-sm font-semibold text-white shadow-[0_10px_20px_rgba(2,40,89,0.25)] transition-colors hover:bg-[#01306d]"
                >
                  Sign in with Asgardeo
                </button>
              </div>
              <div className="mt-8 grid w-full max-w-3xl gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-white/50 bg-white/45 px-5 py-5 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl">
                  <div className="text-3xl font-bold text-[#0b1426]">32%</div>
                  <div className="mt-1 text-base text-slate-700">Avg cost reduction</div>
                </div>
                <div className="rounded-2xl border border-white/50 bg-white/45 px-5 py-5 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl">
                  <div className="text-3xl font-bold text-[#0b1426]">150k+</div>
                  <div className="mt-1 text-base text-slate-700">Vehicles modeled</div>
                </div>
                <div className="rounded-2xl border border-white/50 bg-white/45 px-5 py-5 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl">
                  <div className="text-3xl font-bold text-[#0b1426]">24/7</div>
                  <div className="mt-1 text-base text-slate-700">Fleet visibility</div>
                </div>
              </div>
            </div>
            <div className="grid gap-4 self-stretch sm:grid-cols-2">
              <div className="rounded-[1.5rem] border border-white/50 bg-white/50 p-7 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl">
                <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-600">
                  Planning depth
                </div>
                <div className="mt-3 text-4xl font-bold text-[#0b1426]">4,800+</div>
                <p className="mt-2 text-base leading-relaxed text-slate-700">
                  Route, duty-cycle, and charging scenarios processed for fleet decisions.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/50 bg-white/50 p-7 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl">
                <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-600">
                  Live insights
                </div>
                <div className="mt-3 text-4xl font-bold text-[#0b1426]">Realtime</div>
                <p className="mt-2 text-base leading-relaxed text-slate-700">
                  Compare emissions, TCO, and utilization without leaving the page.
                </p>
              </div>
              <div className="rounded-[1.5rem] border border-white/50 bg-white/50 p-7 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl sm:col-span-2">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-600">
                      Fleet readiness
                    </div>
                    <div className="mt-2 text-4xl font-bold text-[#0b1426]">92%</div>
                  </div>
                  <div className="h-20 w-20 rounded-full border-[7px] border-[#d9edf7] border-t-[#1ccbf0]" />
                </div>
                <p className="mt-3 text-base leading-relaxed text-slate-700">
                  A compact snapshot of the platform, so the hero feels populated on large screens.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Intelligence Section */}
        <section id="platform" className="bg-[#002859] py-14 text-white">
          <div className="mx-auto max-w-[1700px] px-4 text-center sm:px-6 lg:px-10">
            <h2 className="font-hanken text-3xl font-semibold sm:text-4xl">
              Industrial Intelligence for Electrification
            </h2>
            <p className="mt-3 text-base text-slate-200 sm:text-lg">
              The tools you need to transition from ICE to EV with total
              confidence.
            </p>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {[
                {
                  icon: BarChart3,
                  title: "Financial Savings",
                  desc: "Our TCO engine identifies an average of 32% reduction in long-term operational costs compared to traditional fleets.",
                },
                {
                  icon: Leaf,
                  title: "CO2 Reduction",
                  desc: "Automated ESG reporting tracks every gram of carbon saved, making compliance and green-branding effortless for your enterprise.",
                },
                {
                  icon: Zap,
                  title: "Operational Efficiency",
                  desc: "Real-time route simulation and load-balancing algorithms ensure your fleet stays on the road with optimized charging cycles.",
                },
              ].map((item, i) => (
                <div key={i} className="rounded-xl border border-white/55 bg-white/55 p-7 text-left text-[#0b1426] shadow-[0_16px_30px_rgba(11,20,38,0.06)] backdrop-blur-md">
                  <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-md bg-[#e5e9f0] text-[#0b3a7a]">
                    <item.icon size={18} />
                  </div>
                  <h3 className="text-base font-semibold">{item.title}</h3>
                  <p className="mt-2 text-base leading-relaxed text-slate-700">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Models Section */}
        <section id="vehicles" className="bg-[#f3f4f7] py-14 text-[#0b1426]">
          <div className="mx-auto max-w-[1700px] px-4 sm:px-6 lg:px-10">
            <div className="flex items-end justify-between">
              <div>
                <h2 className="font-hanken text-3xl font-semibold sm:text-4xl">
                  Featured BYD Models
                </h2>
                <p className="mt-2 text-base text-slate-500">
                  Precision-engineered for the modern supply chain.
                </p>
              </div>
              <a
                href="#"
                className="text-base font-semibold text-slate-500 hover:text-[#0b1426]"
              >
                View Full Fleet →
              </a>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {[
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
              ].map((vehicle, i) => (
                <div key={i} className="flex h-full flex-col overflow-hidden rounded-2xl border border-white/55 bg-white/55 shadow-[0_18px_40px_rgba(11,20,38,0.08)] backdrop-blur-xl">
                  <div className="relative h-64 overflow-hidden bg-white/40">
                    <img
                      src={vehicle.img}
                      alt={vehicle.name}
                      className="h-full w-full object-cover object-center mix-blend-multiply"
                    />
                  </div>
                  <div className="flex flex-grow flex-col px-5 pb-5 pt-5">
                    <div className="mb-2 flex items-center justify-between">
                      <h3 className="text-base font-semibold">{vehicle.name}</h3>
                      <span className="rounded-full bg-[#bfe8f6] px-2 py-0.5 text-[10px] font-semibold text-[#1f5f70]">
                        {vehicle.tag}
                      </span>
                    </div>
                    <p className="mt-2 text-base text-slate-700">
                      {vehicle.spec}
                    </p>
                    <button className="mt-4 w-full rounded-md border border-[#c9ced8] py-2.5 text-base font-semibold text-slate-700">
                      View Specs
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Partnership Section */}
        <section id="partnership" className="bg-white py-14">
          <div className="mx-auto max-w-[1700px] px-4 sm:px-6 lg:px-10">
            <div className="overflow-hidden rounded-[2.5rem] border border-slate-200/70 bg-white shadow-[0_20px_50px_rgba(11,20,38,0.06)]">
              <div className="grid gap-0 xl:grid-cols-[1fr_1.1fr]">
                <div className="p-8 sm:p-10">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="rounded-full bg-[#022859] px-4 py-1.5 text-sm font-semibold text-white">
                      JKH CG Auto
                    </span>
                    <span className="text-sm font-medium text-slate-400">×</span>
                    <span className="rounded-full border border-[#bcd3ea] bg-[#f4f8fc] px-4 py-1.5 text-sm font-semibold text-[#0b3a7a]">
                      BYD
                    </span>
                  </div>

                  <h3 className="font-hanken mt-6 text-3xl font-semibold text-[#0b1426] sm:text-4xl">
                    A Partnership of Heritage and Innovation
                  </h3>

                  <p className="mt-4 max-w-xl text-base leading-relaxed text-slate-700">
                    JKH CG Auto brings decades of automotive operational
                    excellence, now fused with BYD&apos;s global leadership in
                    electric drivetrain technology. Volt-Plan is the intelligence
                    layer that makes this partnership actionable for your
                    business.
                  </p>

                  <div className="mt-8 grid gap-4 md:grid-cols-2">
                    <div className="rounded-2xl border border-[#e4e8f0] bg-[#f7f9fc] p-5">
                      <div className="flex items-center gap-2 text-sm font-semibold text-[#0b1426]">
                        <Shield size={16} className="text-[#0b3a7a]" />
                        Official Partner
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-600">
                        Verified BYD Fleet Solutions partner for commercial electrification.
                      </p>
                    </div>
                    <div className="rounded-2xl border border-[#e4e8f0] bg-[#f7f9fc] p-5">
                      <div className="text-3xl font-bold text-[#0b1426]">150k+</div>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">
                        Commercial EVs powered across fleet operations.
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 rounded-2xl border border-[#e4e8f0] bg-[#f7f9fc] p-5">
                    <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                      What this means
                    </div>
                    <p className="mt-2 text-base leading-relaxed text-slate-700">
                      One partner brings operational heritage, the other brings electric drivetrain leadership, and Volt-Plan makes the transition actionable.
                    </p>
                  </div>
                </div>

                <div className="grid gap-4 bg-[#f8fbff] p-4 sm:p-6">
                  <div className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
                    <div className="overflow-hidden rounded-[2rem] shadow-[0_18px_40px_rgba(11,20,38,0.08)]">
                      <img
                        src="/landing/collage-person.jpg"
                        alt="Operations"
                        className="h-[260px] w-full object-cover sm:h-[320px]"
                      />
                    </div>
                    <div className="rounded-[2rem] border border-white/40 bg-[#022859] p-6 text-white shadow-[0_18px_40px_rgba(11,20,38,0.10)]">
                      <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-200">
                        Operational uptime
                      </div>
                      <div className="mt-3 text-4xl font-bold">99.8%</div>
                      <p className="mt-2 text-sm leading-relaxed text-slate-200">
                        Reliability and support built for enterprise-scale fleet rollout.
                      </p>
                    </div>
                  </div>

                  <div className="rounded-[2rem] border border-[#e4e8f0] bg-white p-6 shadow-[0_18px_40px_rgba(11,20,38,0.08)]">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <div className="text-sm font-semibold uppercase tracking-[0.14em] text-slate-500">
                          Partnership layer
                        </div>
                        <div className="mt-2 text-2xl font-semibold text-[#0b1426]">
                          Official BYD Fleet Solutions Partner
                        </div>
                      </div>
                      <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#f4f8fc] text-[#0b3a7a]">
                        <Shield size={22} />
                      </div>
                    </div>
                  </div>

                  <div className="overflow-hidden rounded-[2rem] shadow-[0_18px_40px_rgba(11,20,38,0.08)]">
                    <img
                      src="/landing/collage-team.jpg"
                      alt="Fleet team"
                      className="h-[220px] w-full object-cover sm:h-[260px]"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section id="contact" className="bg-[#032757] py-14 text-center text-white">
          <div className="mx-auto max-w-4xl px-4 sm:px-6">
            <h2 className="font-hanken text-3xl font-semibold sm:text-4xl">
              Ready to Electrify Your Operations?
            </h2>
            <p className="mt-4 text-base text-slate-200 sm:text-lg">
              Join hundreds of fleet managers using Volt-Plan to reduce costs
              and future-proof their logistics. No credit card required to start
              your TCO assessment.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
              <button
                onClick={login}
                className="rounded-lg bg-white px-6 py-3 text-base font-semibold text-[#032757] shadow-sm"
              >
                Start Your 14-Day Free Trial
              </button>
              <button
                onClick={login}
                className="rounded-lg border border-white/70 px-6 py-3 text-base font-semibold text-white"
              >
                Talk to a Specialist
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#002957] pt-10 text-white">
        <div className="mx-auto max-w-[1700px] px-4 sm:px-6 lg:px-10">
          <div className="grid gap-8 border-b border-white/10 pb-6 md:grid-cols-[1.5fr_1fr_1fr]">
            <div>
              <div className="text-base font-semibold">Volt-Plan</div>
              <p className="mt-2 max-w-sm text-base text-slate-200">
                The intelligence layer for large-scale fleet electrification,
                built in partnership with JKH CG Auto and BYD.
              </p>
            </div>
            <div>
              <h5 className="text-sm font-semibold uppercase tracking-widest text-slate-200">
                Platform
              </h5>
              <ul className="mt-3 space-y-2 text-base text-slate-300">
                <li>TCO Engine</li>
                <li>ESG Reporter</li>
                <li>Fleet Match</li>
              </ul>
            </div>
            <div>
              <h5 className="text-sm font-semibold uppercase tracking-widest text-slate-200">
                Legal
              </h5>
              <ul className="mt-3 space-y-2 text-base text-slate-300">
                <li>Privacy Policy</li>
                <li>Terms of Service</li>
                <li>API Documentation</li>
              </ul>
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-4 py-5 text-base text-slate-300 md:flex-row">
            <span>
              © 2026 Volt Plan BTO. Industrial Intelligence for Fleet
              Decarbonization.
            </span>
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                <Globe size={12} />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                <Shield size={12} />
              </span>
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/10">
                <Share2 size={12} />
              </span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};
