"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { Briefcase, Calendar, MapPin } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SectionHeading } from "@/components/SectionHeading";

export function ExperienceSection() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start 80%", "end 60%"],
  });
  const lineScaleY = useTransform(scrollYProgress, [0, 1], [0, 1]);

  return (
    <section
      id="experience"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="1.5+ Years In Production"
          title="Work Experience"
          description="Delivering measurable backend performance gains, fault-tolerant pipelines, and responsive product interfaces."
          accent="emerald"
        />

        <div ref={containerRef} className="relative pl-5 sm:pl-10">
          {/* Static background timeline rail */}
          <div
            aria-hidden="true"
            className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px bg-white/[0.08]"
          />

          {/* Scroll-animated glowing progress line */}
          <motion.div
            aria-hidden="true"
            style={{ scaleY: lineScaleY }}
            className="absolute left-[7px] sm:left-[11px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-cyan-400 via-indigo-400 to-emerald-400"
          />

          <div className="space-y-8">
            {portfolioData.experiences.map((exp, idx) => (
              <motion.div
                key={exp.id}
                initial={{ opacity: 0, x: -12 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, amount: 0.04 }}
                transition={{
                  duration: 0.24,
                  delay: idx * 0.04,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="relative"
              >
                {/* Timeline node dot */}
                <span
                  aria-hidden="true"
                  className="absolute -left-5 sm:-left-10 top-7 flex h-4 w-4 sm:h-6 sm:w-6 items-center justify-center rounded-full border border-cyan-400/50 bg-[#06070a]"
                >
                  {exp.current && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400/50" />
                  )}
                  <span
                    className={`relative h-2 w-2 rounded-full ${
                      exp.current
                        ? "bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.9)]"
                        : "bg-cyan-400"
                    }`}
                  />
                </span>

                <SpotlightCard
                  className={`p-5 sm:p-7 ${
                    exp.current ? "border-l-2 border-l-emerald-400/75" : ""
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h3 className="text-xl font-semibold text-white">
                          {exp.role}
                        </h3>
                        {exp.current && (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-2.5 py-0.5 text-[11px] font-mono text-emerald-300">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                            Current
                          </span>
                        )}
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-sm text-cyan-300 font-medium">
                        <Briefcase className="h-3.5 w-3.5" />
                        <span>{exp.company}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                      <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1">
                        <Calendar className="h-3.5 w-3.5 text-cyan-400/80" />
                        {exp.period}
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5 text-slate-500" />
                        {exp.location}
                      </span>
                    </div>
                  </div>

                  <p className="text-sm text-slate-300 leading-relaxed mb-4">
                    {exp.summary}
                  </p>

                  <ul className="space-y-2 mb-5">
                    {exp.highlights.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-slate-400 leading-relaxed"
                      >
                        <span className="mt-2 h-1.5 w-1.5 rounded-full bg-cyan-400/80 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="flex flex-wrap gap-1.5 pt-4 border-t border-white/[0.1]">
                    {exp.tech.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/[0.1] bg-white/[0.06] px-2.5 py-1 text-[11px] font-mono text-slate-200"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </SpotlightCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
