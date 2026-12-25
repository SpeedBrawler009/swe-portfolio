"use client";

import { motion } from "framer-motion";
import { Cloud, Code2, Layout, Server } from "lucide-react";
import { portfolioData, type SkillGroup } from "@/data/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SectionHeading } from "@/components/SectionHeading";
import { cn } from "@/lib/utils";

const ICON_MAP: Record<SkillGroup["iconName"], typeof Code2> = {
  code: Code2,
  layout: Layout,
  server: Server,
  cloud: Cloud,
};

const GROUP_ACCENTS = [
  {
    iconBox:
      "border-cyan-400/35 bg-cyan-400/15 text-cyan-300 shadow-[0_0_22px_rgba(34,211,238,0.18)]",
    pillHover: "hover:border-cyan-400/45 hover:bg-cyan-400/[0.1]",
    contextHover: "group-hover/pill:text-cyan-300",
    topLine: "via-cyan-400/70",
  },
  {
    iconBox:
      "border-indigo-400/35 bg-indigo-400/15 text-indigo-300 shadow-[0_0_22px_rgba(129,140,248,0.18)]",
    pillHover: "hover:border-indigo-400/45 hover:bg-indigo-400/[0.1]",
    contextHover: "group-hover/pill:text-indigo-300",
    topLine: "via-indigo-400/70",
  },
  {
    iconBox:
      "border-emerald-400/35 bg-emerald-400/15 text-emerald-300 shadow-[0_0_22px_rgba(52,211,153,0.18)]",
    pillHover: "hover:border-emerald-400/45 hover:bg-emerald-400/[0.1]",
    contextHover: "group-hover/pill:text-emerald-300",
    topLine: "via-emerald-400/70",
  },
  {
    iconBox:
      "border-amber-400/35 bg-amber-400/15 text-amber-300 shadow-[0_0_22px_rgba(251,191,36,0.18)]",
    pillHover: "hover:border-amber-400/45 hover:bg-amber-400/[0.1]",
    contextHover: "group-hover/pill:text-amber-300",
    topLine: "via-amber-400/70",
  },
];

export function SkillsSection() {
  return (
    <section id="skills" className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 scroll-mt-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Technical Stack"
          title="Skills & Engineering Toolkit"
          description="Battle-tested languages, frameworks, and infrastructure tools I use daily to ship fast, reliable software."
          accent="indigo"
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {portfolioData.skillGroups.map((group, groupIdx) => {
            const Icon = ICON_MAP[group.iconName];
            const accent = GROUP_ACCENTS[groupIdx % GROUP_ACCENTS.length];
            return (
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.04 }}
                transition={{
                  duration: 0.24,
                  delay: groupIdx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <SpotlightCard className="h-full overflow-hidden p-5 sm:p-7">
                  <div
                    aria-hidden="true"
                    className={cn(
                      "pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent opacity-60",
                      accent.topLine
                    )}
                  />
                  {/* Decorative white micro-dot corner art */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute top-0 right-0 h-24 w-32 bg-dot-matrix opacity-55 [mask-image:radial-gradient(circle_at_top_right,#000,transparent_72%)]"
                  />

                  <div className="relative flex items-start justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3.5">
                      <motion.div
                        whileHover={{ rotate: 8, scale: 1.08 }}
                        transition={{ type: "spring", stiffness: 360, damping: 20 }}
                        className={cn(
                          "flex h-11 w-11 items-center justify-center rounded-xl border",
                          accent.iconBox
                        )}
                      >
                        <Icon className="h-5 w-5" />
                      </motion.div>
                      <div>
                        <h3 className="text-lg font-semibold text-white">
                          {group.title}
                        </h3>
                        <p className="text-xs text-slate-300/80 mt-0.5">
                          {group.subtitle}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">
                      0{groupIdx + 1}
                    </span>
                  </div>

                  <div className="relative flex flex-wrap gap-2.5">
                    {group.skills.map((skill) => (
                      <div
                        key={skill.name}
                        className={cn(
                          "group/pill inline-flex items-center gap-2 rounded-xl border border-white/[0.14] bg-white/[0.05] px-3.5 py-2 text-xs transition-all duration-150 hover:-translate-y-0.5",
                          accent.pillHover
                        )}
                      >
                        <span className="font-medium text-white">
                          {skill.name}
                        </span>
                        {skill.context && (
                          <span
                            className={cn(
                              "font-mono text-[10px] text-slate-400 border-l border-white/[0.14] pl-2 transition-colors",
                              accent.contextHover
                            )}
                          >
                            {skill.context}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
