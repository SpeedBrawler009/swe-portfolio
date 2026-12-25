"use client";

import { useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowRight,
  Check,
  Copy,
  MapPin,
  Sparkles,
  Terminal,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { cn } from "@/lib/utils";
import {
  GitHubIcon,
  LeetCodeIcon,
  LinkedInIcon,
} from "@/components/SocialIcons";
import { MagneticWrapper } from "@/components/MagneticWrapper";
import { TechMarquee } from "@/components/TechMarquee";
import { HollowKnightPet } from "@/components/HollowKnightPet";

type TerminalTab = "whoami" | "stack" | "funFacts";

const TAB_LABELS: { id: TerminalTab; label: string }[] = [
  { id: "whoami", label: "whoami" },
  { id: "stack", label: "stack.json" },
  { id: "funFacts", label: "fun_facts.md" },
];

export function HeroSection() {
  const { profile } = portfolioData;
  const [activeTab, setActiveTab] = useState<TerminalTab>("whoami");
  const [copied, setCopied] = useState(false);

  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ["start start", "end start"],
  });
  const terminalParallaxY = useTransform(scrollYProgress, [0, 1], [0, 20]);
  const haloRotate = useTransform(scrollYProgress, [0, 1], [0, 35]);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  return (
    <section
      ref={heroRef}
      id="top"
      className="relative pt-24 pb-10 sm:pt-36 sm:pb-16 overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
          {/* Left Column: Kinetic Typography & CTAs */}
          <div className="lg:col-span-7 relative z-10">
            {/* Status Pill */}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="inline-flex flex-wrap items-center gap-2.5 rounded-full border border-white/[0.1] bg-white/[0.03] px-3.5 py-1.5 text-xs text-slate-300 mb-6 backdrop-blur-sm"
            >
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="font-mono text-emerald-300">
                {profile.role}
              </span>
              <span className="text-slate-600">•</span>
              <span className="text-slate-400">Bank of America</span>
            </motion.div>

            {/* Main Headline */}
            <motion.h1
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.08,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="text-[1.78rem] leading-[1.12] min-[380px]:text-[2rem] sm:text-5xl xl:text-6xl font-semibold tracking-tight text-white sm:leading-[1.08]"
            >
              {profile.headlinePrefix}{" "}
              <span className="bg-gradient-to-r from-white via-cyan-200 to-indigo-300 bg-clip-text text-transparent">
                {profile.headlineAccent}
              </span>
            </motion.h1>

            {/* Subtext Bio */}
            <motion.p
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.16,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-6 max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed"
            >
              Hi, I&apos;m{" "}
              <span className="text-slate-100 font-medium">{profile.name}</span>.{" "}
              {profile.bio}
            </motion.p>

            {/* Action Buttons & Profiles */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.55,
                delay: 0.24,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mt-8 flex flex-wrap items-center gap-3.5"
            >
              <MagneticWrapper strength={0.22}>
                <motion.a
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  href="#projects"
                  className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_28px_rgba(255,255,255,0.22)] hover:bg-cyan-100 hover:shadow-[0_0_38px_rgba(34,211,238,0.38)] transition-all"
                >
                  Explore Projects
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </motion.a>
              </MagneticWrapper>

              <MagneticWrapper strength={0.18}>
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleCopyEmail}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/[0.06] px-5 py-3 text-sm font-medium text-white hover:bg-white/[0.12] hover:border-white/40 transition-colors cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4 text-emerald-400" />
                      <span className="text-emerald-300">Email Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4 text-slate-400" />
                      <span>Copy Email</span>
                    </>
                  )}
                </motion.button>
              </MagneticWrapper>

              <div className="flex items-center gap-2 ml-1">
                <a
                  href={profile.socials.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub"
                  title="GitHub — SpeedyG3"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-slate-300 hover:text-cyan-300 hover:border-cyan-400/35 hover:-translate-y-0.5 active:scale-[0.96] transition-all"
                >
                  <GitHubIcon className="h-4 w-4" />
                </a>
                <a
                  href={profile.socials.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                  title="LinkedIn"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-slate-300 hover:text-cyan-300 hover:border-cyan-400/35 hover:-translate-y-0.5 active:scale-[0.96] transition-all"
                >
                  <LinkedInIcon className="h-4 w-4" />
                </a>
                <a
                  href={profile.socials.leetcode}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LeetCode"
                  title="LeetCode — GK_Hrishikesh009"
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/[0.1] bg-white/[0.03] text-slate-300 hover:text-amber-300 hover:border-amber-400/35 hover:-translate-y-0.5 active:scale-[0.96] transition-all"
                >
                  <LeetCodeIcon className="h-4 w-4" />
                </a>
              </div>
            </motion.div>

            {/* Quick Location & Meta Strip */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.5, delay: 0.34 }}
              className="mt-7 flex flex-wrap items-center gap-5 text-xs font-mono text-slate-500"
            >
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 text-cyan-400/80" />
                {profile.location} ({profile.timezone})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-indigo-400/80" />
                Java • Spring Boot • MERN • LLMs &amp; QML
              </span>
            </motion.div>
          </div>

          {/* Right Column: Interactive Terminal + Orbital Vector Art */}
          <motion.div
            style={{ y: terminalParallaxY }}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.65,
              delay: 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-5 relative flex flex-col gap-4"
          >
            {/* Decorative static orbital SVG ring behind terminal (zero continuous 60fps spin overhead) */}
            <motion.div
              aria-hidden="true"
              style={{ rotate: haloRotate }}
              className="pointer-events-none absolute -inset-12 -z-10 flex items-center justify-center opacity-50"
            >
              <svg viewBox="0 0 420 420" fill="none" className="w-full h-full">
                <circle
                  cx="210"
                  cy="210"
                  r="185"
                  stroke="rgba(34,211,238,0.16)"
                  strokeWidth="1"
                  strokeDasharray="5 9"
                />
                <circle
                  cx="210"
                  cy="210"
                  r="142"
                  stroke="rgba(129,140,248,0.15)"
                  strokeWidth="1"
                />
                <circle cx="210" cy="25" r="3" fill="#22d3ee" opacity="0.8" />
                <circle cx="352" cy="210" r="2.5" fill="#818cf8" opacity="0.8" />
              </svg>
            </motion.div>

            {/* Interactive Terminal Card */}
            <div className="relative rounded-2xl border border-white/[0.16] bg-[#0e1320]/95 shadow-[0_24px_60px_rgba(0,0,0,0.68),inset_0_1px_0_rgba(255,255,255,0.09)] overflow-hidden">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-cyan-400/50 to-transparent"
              />

              {/* Terminal Top Chrome */}
              <div className="flex items-center justify-between border-b border-white/[0.07] bg-white/[0.02] px-4 py-3">
                <div className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-rose-500/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-400/75" />
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/75" />
                </div>
                <div className="flex items-center gap-1.5 text-[11px] font-mono text-slate-400">
                  <Terminal className="h-3 w-3 text-cyan-400" />
                  <span>zsh — {profile.handle}</span>
                </div>
              </div>

              {/* Interactive Tabs */}
              <div className="flex items-center gap-1 overflow-x-auto border-b border-white/[0.06] px-3 py-2 bg-black/25">
                {TAB_LABELS.map((tab) => {
                  const isActive = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={cn(
                        "relative px-3 py-1 rounded-lg text-xs font-mono transition-colors cursor-pointer",
                        isActive
                          ? "text-cyan-200"
                          : "text-slate-500 hover:text-slate-300"
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="terminal-tab-pill"
                          transition={{
                            type: "spring",
                            stiffness: 400,
                            damping: 30,
                          }}
                          className="absolute inset-0 rounded-lg bg-cyan-400/12 border border-cyan-400/25"
                        />
                      )}
                      <span className="relative z-10">{tab.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Terminal Body (CSS grid stacks invisible sizers at [grid-area:1/1] so height stays identical across all tabs) */}
              <div className="p-4 sm:p-5 flex flex-col justify-between font-mono text-xs sm:text-[13px] leading-relaxed">
                <div className="grid">
                  {TAB_LABELS.map((tab) => (
                    <div
                      key={`sizer-${tab.id}`}
                      aria-hidden="true"
                      className="invisible pointer-events-none select-none col-start-1 row-start-1 space-y-2"
                    >
                      {profile.terminalSnippets[tab.id].map((line) => (
                        <div key={line} className="break-words">
                          {line}
                        </div>
                      ))}
                    </div>
                  ))}

                  <div className="col-start-1 row-start-1">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={activeTab}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="space-y-2"
                      >
                        {profile.terminalSnippets[activeTab].map(
                          (line, idx) => (
                            <div
                              key={line}
                              className={cn(
                                "break-words",
                                idx === 0
                                  ? "text-cyan-300 font-medium"
                                  : "text-slate-300/90"
                              )}
                            >
                              {line}
                            </div>
                          )
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                <div className="mt-3 flex items-center gap-1.5 text-slate-500">
                  <span className="text-emerald-400">$</span>
                  <motion.span
                    animate={{ opacity: [1, 0, 1] }}
                    transition={{ duration: 1.1, repeat: Infinity }}
                    className="inline-block h-3.5 w-1.5 bg-cyan-400"
                  />
                </div>
              </div>
            </div>

            {/* 3 Quick Cards: 01 Stat | 02 Stat | 03 Hollow Knight Path of Pain */}
            <div className="grid grid-cols-1 min-[480px]:grid-cols-3 gap-3">
              {profile.quickStats.map((stat, idx) => {
                if (idx === 2) {
                  return <HollowKnightPet key="hollow-knight-03" />;
                }
                return (
                  <motion.div
                    key={stat.label}
                    whileHover={{ y: -3 }}
                    transition={{ type: "spring", stiffness: 320, damping: 22 }}
                    className="relative min-w-0 overflow-hidden rounded-xl border border-white/[0.14] bg-[#101522]/95 p-3.5 text-left flex flex-col justify-between min-h-[112px] shadow-[0_10px_28px_rgba(0,0,0,0.45),inset_0_1px_0_rgba(255,255,255,0.07)]"
                  >
                    <div
                      aria-hidden="true"
                      className="absolute top-0 right-0 h-8 w-8 bg-dot-matrix opacity-50"
                    />
                    <div className="text-[10px] font-mono text-slate-400 mb-1">
                      0{idx + 1}
                    </div>
                    <div className="min-w-0">
                      <div className="text-base sm:text-xl font-semibold tracking-tight text-white">
                        {stat.value}
                      </div>
                      <div className="mt-0.5 text-[11px] font-medium text-cyan-300 truncate">
                        {stat.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-400 truncate">
                        {stat.detail}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Infinite Engineering Stack Marquee */}
      <TechMarquee />
    </section>
  );
}
