"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Award,
  BookOpen,
  Trophy,
  Users,
} from "lucide-react";
import { portfolioData, type AchievementItem } from "@/data/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SectionHeading } from "@/components/SectionHeading";
import { cn } from "@/lib/utils";

type FilterType = "All" | AchievementItem["type"];

const FILTERS: FilterType[] = [
  "All",
  "Publication",
  "Certification",
  "Hackathon",
  "Extracurricular",
];

const TYPE_STYLES: Record<
  AchievementItem["type"],
  { icon: typeof Trophy; pill: string }
> = {
  Publication: {
    icon: BookOpen,
    pill: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300",
  },
  Certification: {
    icon: Award,
    pill: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
  },
  Hackathon: {
    icon: Trophy,
    pill: "border-amber-400/25 bg-amber-400/10 text-amber-300",
  },
  Extracurricular: {
    icon: Users,
    pill: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
  },
};

export function AchievementsSection() {
  const [filter, setFilter] = useState<FilterType>("All");

  const items =
    filter === "All"
      ? portfolioData.achievementsAndExtracurriculars
      : portfolioData.achievementsAndExtracurriculars.filter(
          (item) => item.type === filter
        );

  return (
    <section
      id="achievements"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <SectionHeading
              eyebrow="Research, Credentials & Leadership"
              title="Publications, Certifications & Extracurriculars"
              description="Peer-reviewed quantum ML research, cloud & data science certifications, hackathons, open-source leadership, and community volunteering."
              accent="amber"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#0c0f17]/90 p-1.5 self-start md:self-end md:mb-14">
            {FILTERS.map((f) => {
              const active = filter === f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => setFilter(f)}
                  className={cn(
                    "relative rounded-xl px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    active
                      ? "text-slate-950 font-semibold"
                      : "text-slate-400 hover:text-slate-100"
                  )}
                >
                  {active && (
                    <motion.span
                      layoutId="achievement-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-300 to-indigo-300"
                    />
                  )}
                  <span className="relative z-10">{f}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          <AnimatePresence mode="popLayout">
            {items.map((item, idx) => {
              const style = TYPE_STYLES[item.type];
              const Icon = style.icon;
              return (
                <motion.div
                  key={item.id}
                  layout="position"
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{
                    duration: 0.2,
                    delay: idx * 0.025,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <SpotlightCard className="h-full overflow-hidden p-5 sm:p-6 flex flex-col justify-between hover:-translate-y-1 transition-transform duration-300">
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute -top-4 -right-4 h-20 w-24 bg-diagonal-hatch opacity-70 [mask-image:radial-gradient(circle,#000,transparent_70%)]"
                    />

                    <div className="relative">
                      <div className="flex items-center justify-between gap-2 mb-4">
                        <span
                          className={cn(
                            "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono",
                            style.pill
                          )}
                        >
                          <Icon className="h-3 w-3" />
                          {item.type}
                        </span>
                        <span className="text-xs font-mono text-slate-500">
                          {item.date}
                        </span>
                      </div>

                      <h3 className="text-lg font-semibold text-white leading-snug group-hover:text-cyan-200 transition-colors">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-xs font-medium text-cyan-300">
                        {item.organization}
                      </p>

                      <p className="mt-3 text-sm text-slate-300/85 leading-relaxed">
                        {item.description}
                      </p>
                    </div>

                    <div className="relative mt-5 pt-4 border-t border-white/[0.1] flex items-center justify-between gap-3">
                      {item.metric ? (
                        <span className="rounded-lg border border-white/[0.14] bg-white/[0.06] px-2.5 py-1 text-xs font-mono text-slate-100 truncate">
                          {item.metric}
                        </span>
                      ) : (
                        <span />
                      )}

                      {item.link && (
                        <a
                          href={item.link}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-medium text-cyan-300 hover:text-cyan-200 transition-colors shrink-0"
                        >
                          {item.linkLabel ?? "View"}
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </a>
                      )}
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
