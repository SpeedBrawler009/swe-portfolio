"use client";

import { motion } from "framer-motion";
import { Award, BookOpen, Calendar, GraduationCap, MapPin } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SectionHeading } from "@/components/SectionHeading";

export function EducationSection() {
  return (
    <section
      id="education"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Academic Foundation"
          title="Education"
          description="Strong computer science fundamentals across algorithms, systems architecture, databases, and software engineering."
          accent="indigo"
        />

        <div className="grid grid-cols-1 gap-6">
          {portfolioData.education.map((edu, idx) => (
            <motion.div
              key={edu.id}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.04 }}
              transition={{
                duration: 0.24,
                delay: idx * 0.04,
                ease: [0.22, 1, 0.36, 1],
              }}
            >
              <SpotlightCard className="relative overflow-hidden p-5 sm:p-8">
                {/* Subtle diagonal blueprint hatch pattern in top corner */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 right-0 h-32 w-64 bg-diagonal-hatch opacity-80 [mask-image:radial-gradient(ellipse_at_top_right,#000,transparent_75%)]"
                />

                <div className="relative flex flex-col lg:flex-row lg:items-start justify-between gap-6">
                  {/* Left: Degree & Institution */}
                  <div className="flex-1">
                    <div className="flex items-start gap-4">
                      <motion.div
                        whileHover={{ rotate: -6, scale: 1.06 }}
                        transition={{ type: "spring", stiffness: 320, damping: 20 }}
                        className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-indigo-400/25 bg-indigo-400/10 text-indigo-300 shadow-[0_0_24px_rgba(129,140,248,0.16)]"
                      >
                        <GraduationCap className="h-6 w-6" />
                      </motion.div>
                      <div>
                        <h3 className="text-lg sm:text-2xl font-semibold text-white break-words">
                          {edu.degree} — {edu.field}
                        </h3>
                        <p className="mt-1 text-base text-cyan-300 font-medium">
                          {edu.institution}
                        </p>
                        <div className="mt-2.5 flex flex-wrap items-center gap-3 text-xs font-mono text-slate-400">
                          <span className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1">
                            <Calendar className="h-3.5 w-3.5 text-indigo-300" />
                            {edu.period}
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <MapPin className="h-3.5 w-3.5 text-slate-500" />
                            {edu.location}
                          </span>
                          {edu.grade && (
                            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-emerald-400/10 px-2.5 py-1 text-emerald-300">
                              <Award className="h-3.5 w-3.5" />
                              {edu.grade}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Highlights */}
                    <ul className="mt-6 space-y-2.5">
                      {edu.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                        >
                          <span className="mt-2 h-1.5 w-1.5 rounded-full bg-indigo-400 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {/* Right: Core Coursework */}
                  <div className="lg:w-80 shrink-0 rounded-xl border border-white/[0.14] bg-[#080b13]/90 p-5">
                    <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-slate-300 mb-3.5">
                      <BookOpen className="h-3.5 w-3.5 text-cyan-400" />
                      Core Coursework
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {edu.coursework.map((course) => (
                        <span
                          key={course}
                          className="rounded-lg border border-white/[0.12] bg-white/[0.05] px-2.5 py-1 text-xs text-slate-100 hover:border-indigo-400/45 hover:text-indigo-200 transition-colors"
                        >
                          {course}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </SpotlightCard>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
