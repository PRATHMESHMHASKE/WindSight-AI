"use client"

import { useState, useEffect, useRef } from "react"
import { WindTurbineDashboard } from "@/components/wind-turbine-dashboard"

/* ─── Glowing HUD ring SVG element ─────────────────── */
function HUDRing({ size = 48, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      className={className}
      style={{ filter: "drop-shadow(0 0 6px #22d3ee)" }}
    >
      <circle cx="24" cy="24" r="20" stroke="#22d3ee" strokeWidth="1.5" fill="none" strokeDasharray="6 4" />
      <circle cx="24" cy="24" r="10" stroke="#22d3ee" strokeWidth="1" fill="rgba(34,211,238,0.08)" strokeDasharray="3 5" />
      <circle cx="24" cy="24" r="3" fill="#22d3ee" opacity="0.8" />
      <circle cx="24" cy="24" r="6" stroke="#22d3ee" strokeWidth="0.5" fill="none" />
    </svg>
  )
}

/* ─── Floating particle ────────────────────────────── */
function Particle({ style }: { style: React.CSSProperties }) {
  return (
    <div
      className="absolute w-1.5 h-1.5 rounded-full bg-cyan-400"
      style={{
        filter: "drop-shadow(0 0 4px #22d3ee)",
        animation: "float-particle 4s ease-in-out infinite",
        ...style,
      }}
    />
  )
}

/* ─── Landing page ─────────────────────────────────── */
export default function Home() {
  const [entered, setEntered] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const heroRef = useRef<HTMLDivElement>(null)

  // Show header shadow on scroll
  useEffect(() => {
    const el = heroRef.current
    if (!el) return
    const onScroll = () => setScrolled(el.scrollTop > 40)
    el.addEventListener("scroll", onScroll)
    return () => el.removeEventListener("scroll", onScroll)
  }, [])

  if (entered) return <WindTurbineDashboard />

  return (
    <>
      <style>{`
        @keyframes float-particle {
          0%, 100% { transform: translateY(0) scale(1); opacity: 0.8; }
          50%       { transform: translateY(-18px) scale(1.3); opacity: 0.4; }
        }
        @keyframes hud-spin {
          from { transform: rotate(0deg); }
          to   { transform: rotate(360deg); }
        }
        @keyframes hud-spin-rev {
          from { transform: rotate(0deg); }
          to   { transform: rotate(-360deg); }
        }
        @keyframes hero-text-in {
          from { opacity: 0; transform: translateY(32px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes nav-in {
          from { opacity: 0; transform: translateY(-12px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes bg-ken-burns {
          0%   { transform: scale(1.0); }
          100% { transform: scale(1.06); }
        }
        .hud-ring-outer { animation: hud-spin 8s linear infinite; transform-origin: center; transform-box: fill-box; }
        .hud-ring-inner { animation: hud-spin-rev 5s linear infinite; transform-origin: center; transform-box: fill-box; }
        .hero-bg { animation: bg-ken-burns 20s ease-in-out infinite alternate; }
        .hero-title { animation: hero-text-in 0.9s cubic-bezier(0.22,1,0.36,1) 0.3s both; }
        .hero-subtitle { animation: hero-text-in 0.9s cubic-bezier(0.22,1,0.36,1) 0.55s both; }
        .hero-cta { animation: hero-text-in 0.9s cubic-bezier(0.22,1,0.36,1) 0.75s both; }
        .nav-bar { animation: nav-in 0.7s ease-out both; }
        .get-started-btn {
          background: linear-gradient(135deg, #2563eb, #3b82f6);
          box-shadow: 0 4px 32px rgba(59,130,246,0.5), 0 1px 2px rgba(0,0,0,0.2);
          transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
        }
        .get-started-btn:hover {
          transform: scale(1.05) translateY(-2px);
          box-shadow: 0 8px 48px rgba(59,130,246,0.65), 0 2px 4px rgba(0,0,0,0.2);
          filter: brightness(1.06);
        }
        .get-started-btn:active { transform: scale(0.98); }
        .nav-link {
          position: relative;
          transition: color 0.2s;
          padding-bottom: 2px;
        }
        .nav-link::after {
          content: '';
          position: absolute;
          bottom: 0; left: 0;
          width: 0; height: 1.5px;
          background: #ffffff;
          transition: width 0.25s ease;
        }
        .nav-link:hover::after { width: 100%; }
        .section-fade-in {
          opacity: 0;
          transform: translateY(28px);
          transition: opacity 0.7s ease, transform 0.7s ease;
        }
        .section-fade-in.visible {
          opacity: 1;
          transform: translateY(0);
        }
      `}</style>

      <div ref={heroRef} className="h-screen overflow-y-auto overflow-x-hidden bg-black">

        {/* ── NAVIGATION ─────────────────────── */}
        <nav
          className={`nav-bar fixed top-0 left-0 right-0 z-50 flex items-center justify-between px-6 md:px-10 py-4 transition-all duration-300 ${scrolled ? "bg-black/60 backdrop-blur-md border-b border-white/10" : ""}`}
        >
          {/* Brand */}
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md flex items-center justify-center"
              style={{ background: "linear-gradient(135deg, #0ea370, #3b82f6)" }}>
              <svg viewBox="0 0 40 40" className="w-4 h-4 text-white" fill="currentColor">
                <rect x="19" y="22" width="2" height="14" rx="1" />
                <circle cx="20" cy="20" r="2.5" />
                <g style={{ transformOrigin: "20px 20px", animation: "hud-spin 3s linear infinite" }}>
                  <ellipse cx="20" cy="11" rx="2" ry="9" />
                  <ellipse cx="20" cy="11" rx="2" ry="9" style={{ transform: "rotate(120deg)", transformOrigin: "20px 20px" }} />
                  <ellipse cx="20" cy="11" rx="2" ry="9" style={{ transform: "rotate(240deg)", transformOrigin: "20px 20px" }} />
                </g>
              </svg>
            </div>
            <span className="text-white font-black text-lg tracking-tight">
              Wind<span style={{ background: "linear-gradient(90deg,#22d3ee,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Sight</span>
              <span className="text-white/60 font-light text-sm ml-1">.AI</span>
            </span>
          </div>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {["Features", "About", "Pricing", "Contact"].map((item) => (
              <a key={item} href="#" className="nav-link text-white/90 hover:text-white text-sm font-semibold tracking-wide">
                {item}
              </a>
            ))}
            <button
              onClick={() => setEntered(true)}
              className="ml-2 px-5 py-2 rounded-full text-sm font-bold text-white border border-white/30 hover:border-white/60 hover:bg-white/10 transition-all"
            >
              Dashboard →
            </button>
          </div>

          {/* Mobile menu button */}
          <button
            className="md:hidden flex flex-col gap-1.5 p-2"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Menu"
          >
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? "rotate-45 translate-y-2" : ""}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? "opacity-0" : ""}`} />
            <span className={`block w-5 h-0.5 bg-white transition-all ${menuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
          </button>
        </nav>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="fixed inset-x-0 top-16 z-40 bg-black/90 backdrop-blur-md border-b border-white/10 py-4 px-6 md:hidden">
            {["Features", "About", "Pricing", "Contact"].map((item) => (
              <a key={item} href="#" className="block py-2.5 text-white/90 font-semibold text-sm">{item}</a>
            ))}
            <button onClick={() => setEntered(true)} className="mt-3 w-full get-started-btn text-white font-bold py-2.5 rounded-full text-sm">
              Open Dashboard →
            </button>
          </div>
        )}

        {/* ── HERO SECTION ────────────────────── */}
        <section className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">

          {/* Background image */}
          <div className="absolute inset-0 w-full h-full">
            <img
              src="/hero-wind-farm.png"
              alt="Wind farm hero"
              className="hero-bg w-full h-full object-cover object-center"
              draggable={false}
            />
            {/* Gradient overlays */}
            <div className="absolute inset-0" style={{
              background: "linear-gradient(to bottom, rgba(0,0,0,0.25) 0%, rgba(0,0,0,0.08) 40%, rgba(0,0,0,0.35) 100%)"
            }} />
            <div className="absolute inset-0" style={{
              background: "radial-gradient(ellipse 80% 60% at 50% 80%, rgba(0,0,0,0.35) 0%, transparent 70%)"
            }} />
          </div>

          {/* HUD rings scattered on turbines */}
          <div className="absolute inset-0 pointer-events-none">
            {/* Main centre HUD (on the main turbine hub) */}
            <div className="absolute" style={{ left: "48%", top: "22%", transform: "translate(-50%,-50%)" }}>
              <svg width="72" height="72" viewBox="0 0 72 72" style={{ filter: "drop-shadow(0 0 10px #22d3ee)" }}>
                <circle className="hud-ring-outer" cx="36" cy="36" r="32" stroke="#22d3ee" strokeWidth="1.5" fill="none" strokeDasharray="8 5" />
                <circle className="hud-ring-inner" cx="36" cy="36" r="19" stroke="#22d3ee" strokeWidth="1" fill="rgba(34,211,238,0.06)" strokeDasharray="4 6" />
                <circle cx="36" cy="36" r="4.5" fill="#22d3ee" opacity="0.85" />
                <circle cx="36" cy="36" r="9" stroke="#22d3ee" strokeWidth="0.8" fill="none" opacity="0.5" />
              </svg>
            </div>

            {/* Left turbine HUD */}
            <div className="absolute" style={{ left: "18%", top: "42%", transform: "translate(-50%,-50%)" }}>
              <svg width="40" height="40" viewBox="0 0 40 40" style={{ filter: "drop-shadow(0 0 6px #22d3ee)" }}>
                <circle className="hud-ring-outer" cx="20" cy="20" r="16" stroke="#22d3ee" strokeWidth="1.2" fill="none" strokeDasharray="5 4" />
                <circle cx="20" cy="20" r="3" fill="#22d3ee" opacity="0.7" />
              </svg>
            </div>

            {/* Right turbine HUD */}
            <div className="absolute" style={{ right: "14%", top: "36%", transform: "translate(50%,-50%)" }}>
              <svg width="36" height="36" viewBox="0 0 36 36" style={{ filter: "drop-shadow(0 0 6px #22d3ee)" }}>
                <circle className="hud-ring-outer" cx="18" cy="18" r="14" stroke="#22d3ee" strokeWidth="1" fill="none" strokeDasharray="4 4" />
                <circle cx="18" cy="18" r="2.5" fill="#22d3ee" opacity="0.7" />
              </svg>
            </div>

            {/* Floating particles */}
            <Particle style={{ left: "12%", bottom: "28%", animationDelay: "0s" }} />
            <Particle style={{ left: "28%", bottom: "22%", animationDelay: "0.8s" }} />
            <Particle style={{ left: "8%", bottom: "35%", animationDelay: "1.5s" }} />
            <Particle style={{ right: "18%", bottom: "30%", animationDelay: "0.4s" }} />
            <Particle style={{ right: "30%", bottom: "18%", animationDelay: "1.1s" }} />
            <Particle style={{ left: "55%", bottom: "38%", animationDelay: "2s" }} />
          </div>

          {/* Hero text */}
          <div className="relative z-10 text-center px-6 max-w-4xl mx-auto">
            {/* Eyebrow badge */}
            <div className="hero-title inline-flex items-center gap-2 mb-6 px-4 py-1.5 rounded-full border border-cyan-400/30 bg-cyan-400/10 backdrop-blur-sm">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400" style={{ animation: "float-particle 1.5s ease-in-out infinite" }} />
              <span className="text-cyan-300 text-xs font-bold tracking-widest uppercase">AI-Powered Wind Monitoring</span>
            </div>

            <h1 className="hero-title text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-white leading-[1.05] tracking-tight mb-6" style={{ textShadow: "0 2px 40px rgba(0,0,0,0.5)" }}>
              Anomaly Detection &<br />
              <span style={{
                background: "linear-gradient(90deg, #ffffff 0%, #93c5fd 60%, #22d3ee 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}>
                Early Defect Detection
              </span>
            </h1>

            <p className="hero-subtitle text-lg md:text-xl text-white/80 font-medium mb-10 max-w-xl mx-auto leading-relaxed" style={{ textShadow: "0 1px 12px rgba(0,0,0,0.5)" }}>
              AI-powered monitoring for wind turbines — predict failures before they happen and maximise fleet uptime.
            </p>

            <div className="hero-cta flex flex-col sm:flex-row items-center justify-center gap-4">
              <button
                onClick={() => setEntered(true)}
                className="get-started-btn text-white font-black text-lg px-10 py-4 rounded-full"
              >
                Get Started
              </button>
              <a
                href="#features"
                className="text-white/80 hover:text-white font-semibold text-sm flex items-center gap-2 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="12" cy="12" r="10" /><polygon points="10 8 16 12 10 16 10 8" />
                </svg>
                Watch Demo
              </a>
            </div>
          </div>

          {/* Scroll hint */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1.5 opacity-50">
            <span className="text-white text-[10px] font-semibold tracking-widest uppercase">Scroll to explore</span>
            <div className="w-5 h-8 rounded-full border border-white/40 flex items-start justify-center pt-1.5">
              <div className="w-1 h-2 bg-white rounded-full" style={{ animation: "float-particle 1.5s ease-in-out infinite" }} />
            </div>
          </div>
        </section>

        {/* ── FEATURES SECTION ─────────────────── */}
        <section id="features" className="relative py-24 px-6 bg-gradient-to-b from-[#060d1c] to-[#0b1428]">
          <div className="max-w-6xl mx-auto">
            <div className="text-center mb-16">
              <div className="inline-flex items-center gap-2 mb-4 px-4 py-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/8 backdrop-blur-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span className="text-emerald-300 text-xs font-bold tracking-widest uppercase">Platform Features</span>
              </div>
              <h2 className="text-3xl md:text-5xl font-black text-white mb-4 leading-tight">
                Everything you need to <br />
                <span style={{ background: "linear-gradient(90deg,#10b981,#3b82f6)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  run a smarter farm
                </span>
              </h2>
              <p className="text-white/60 text-lg max-w-2xl mx-auto font-medium">
                From real-time SCADA data to ML-powered failure predictions — WindSight has you covered.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: "🔍", title: "Anomaly Detection", desc: "ML models detect deviations from baseline behavior in real-time, flagging issues before they cascade into failures.", color: "#22d3ee" },
                { icon: "🔮", title: "Predictive Maintenance", desc: "Forecast component wear and schedule maintenance windows to minimize downtime and reduce costs.", color: "#10b981" },
                { icon: "⚡", title: "Energy Analytics", desc: "Track power output, capacity utilization, and efficiency trends across your entire wind farm.", color: "#fbbf24" },
                { icon: "🗺️", title: "Farm Map", desc: "Interactive geospatial map of your turbine fleet with live status overlays and wind pattern visualization.", color: "#8b5cf6" },
                { icon: "🌬️", title: "Wind Rose Charts", desc: "Detailed directional wind analysis to optimize turbine orientation and identify seasonal patterns.", color: "#3b82f6" },
                { icon: "🤖", title: "AI Assistant", desc: "Ask plain-English questions about your fleet and get instant insights powered by our WindSight AI engine.", color: "#f87171" },
              ].map(({ icon, title, desc, color }) => (
                <div key={title}
                  className="group p-6 rounded-2xl border border-white/8 bg-white/4 backdrop-blur-sm hover:bg-white/8 hover:border-white/16 transition-all duration-300 cursor-default"
                  style={{ boxShadow: "0 0 0 0 transparent", transition: "all 0.3s" }}
                  onMouseEnter={e => (e.currentTarget.style.boxShadow = `0 8px 40px ${color}22`)}
                  onMouseLeave={e => (e.currentTarget.style.boxShadow = "0 0 0 0 transparent")}
                >
                  <div className="text-3xl mb-4">{icon}</div>
                  <h3 className="text-white font-bold text-lg mb-2">{title}</h3>
                  <p className="text-white/55 text-sm leading-relaxed font-medium">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── STATS SECTION ─────────────────────── */}
        <section className="py-20 px-6 bg-[#0b1428] border-y border-white/6">
          <div className="max-w-5xl mx-auto">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              {[
                { value: "99.2%", label: "Fleet Uptime", color: "#10b981" },
                { value: "40+", label: "Turbines Monitored", color: "#3b82f6" },
                { value: "3.2 MW", label: "Peak Power Output", color: "#8b5cf6" },
                { value: "<2min", label: "Anomaly Detection", color: "#22d3ee" },
              ].map(({ value, label, color }) => (
                <div key={label} className="flex flex-col items-center gap-2">
                  <span className="text-4xl md:text-5xl font-black" style={{ color }}>{value}</span>
                  <span className="text-white/50 text-sm font-semibold uppercase tracking-wider">{label}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA SECTION ──────────────────────── */}
        <section className="py-24 px-6 bg-gradient-to-b from-[#0b1428] to-[#060d1c]">
          <div className="max-w-3xl mx-auto text-center">
            <h2 className="text-3xl md:text-5xl font-black text-white mb-6 leading-tight">
              Ready to take control of<br />
              <span style={{ background: "linear-gradient(90deg,#10b981,#22d3ee)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                your wind farm?
              </span>
            </h2>
            <p className="text-white/60 text-lg mb-10 font-medium">
              Launch the dashboard and start monitoring your fleet in real-time.
            </p>
            <button
              onClick={() => setEntered(true)}
              className="get-started-btn text-white font-black text-lg px-12 py-4 rounded-full"
            >
              Open Dashboard →
            </button>
          </div>
        </section>

        {/* ── FOOTER ───────────────────────────── */}
        <footer className="py-8 px-6 bg-[#060d1c] border-t border-white/6">
          <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-md flex items-center justify-center"
                style={{ background: "linear-gradient(135deg,#0ea370,#3b82f6)" }}>
                <span className="text-white text-[8px] font-black">W</span>
              </div>
              <span className="text-white font-black text-sm">WindSight<span className="text-white/40 font-light">.AI</span></span>
            </div>
            <div className="flex items-center gap-6 text-white/40 text-xs font-semibold">
              {["Privacy", "Terms", "Support", "Docs"].map(item => (
                <a key={item} href="#" className="hover:text-white/70 transition-colors">{item}</a>
              ))}
            </div>
            <span className="text-white/30 text-xs font-medium">© 2025 WindSight. All rights reserved.</span>
          </div>
        </footer>

      </div>
    </>
  )
}
