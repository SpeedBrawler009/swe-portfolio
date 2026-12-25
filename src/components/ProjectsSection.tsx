"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  ExternalLink,
  FolderGit2,
  Layers,
  X,
  CheckCircle2,
} from "lucide-react";
import {
  portfolioData,
  type ProjectCategory,
  type ProjectItem,
} from "@/data/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SectionHeading } from "@/components/SectionHeading";
import { GitHubIcon } from "@/components/SocialIcons";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { cn } from "@/lib/utils";

const CATEGORIES: ProjectCategory[] = [
  "All",
  "Full-Stack",
  "AI & Computer Vision",
];

const ACCENT_MAP: Record<
  ProjectItem["accentColor"],
  { badge: string; dot: string; line: string; stroke: string }
> = {
  cyan: {
    badge: "border-cyan-400/25 bg-cyan-400/10 text-cyan-300",
    dot: "bg-cyan-400",
    line: "via-cyan-400/60",
    stroke: "#22d3ee",
  },
  violet: {
    badge: "border-indigo-400/25 bg-indigo-400/10 text-indigo-300",
    dot: "bg-indigo-400",
    line: "via-indigo-400/60",
    stroke: "#818cf8",
  },
  emerald: {
    badge: "border-emerald-400/25 bg-emerald-400/10 text-emerald-300",
    dot: "bg-emerald-400",
    line: "via-emerald-400/60",
    stroke: "#34d399",
  },
  amber: {
    badge: "border-amber-400/25 bg-amber-400/10 text-amber-300",
    dot: "bg-amber-400",
    line: "via-amber-400/60",
    stroke: "#fbbf24",
  },
};

export function ProjectsSection() {
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategory>("All");
  const [activeProject, setActiveProject] = useState<ProjectItem | null>(null);
  const { setScrollPaused } = useSmoothScroll();

  const filteredProjects =
    selectedCategory === "All"
      ? portfolioData.projects
      : portfolioData.projects.filter((p) => p.category === selectedCategory);

  useEffect(() => {
    setScrollPaused(Boolean(activeProject));
    return () => setScrollPaused(false);
  }, [activeProject, setScrollPaused]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setActiveProject(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <section
      id="projects"
      className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 scroll-mt-20"
    >
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <SectionHeading
              eyebrow="Selected Work"
              title="Projects & Systems Built"
              description="Production-grade applications, backend infrastructure, and developer tools engineered with an emphasis on performance, reliability, and clean UX."
            />
          </div>

          {/* Interactive Category Filter Pills */}
          <div className="flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/[0.08] bg-[#0c0f17]/90 p-1.5 self-start md:self-end md:mb-14">
            {CATEGORIES.map((category) => {
              const isSelected = selectedCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setSelectedCategory(category)}
                  className={cn(
                    "relative rounded-xl px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer",
                    isSelected
                      ? "text-slate-950 font-semibold"
                      : "text-slate-400 hover:text-slate-100"
                  )}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="project-filter-pill"
                      transition={{
                        type: "spring",
                        stiffness: 380,
                        damping: 30,
                      }}
                      className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-300 to-indigo-300"
                    />
                  )}
                  <span className="relative z-10">{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Responsive Project Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <AnimatePresence mode="popLayout">
            {filteredProjects.map((project, index) => {
              const accent = ACCENT_MAP[project.accentColor];
              return (
                <motion.div
                  key={project.id}
                  layout="position"
                  initial={{ opacity: 0, y: 12, scale: 0.985 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.97 }}
                  transition={{
                    duration: 0.2,
                    delay: index * 0.03,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                >
                  <SpotlightCard
                    onClick={() => setActiveProject(project)}
                    className="h-full overflow-hidden p-5 sm:p-7 flex flex-col justify-between hover:-translate-y-1.5 transition-transform duration-300"
                  >
                    {/* Top shimmer line */}
                    <div
                      aria-hidden="true"
                      className={cn(
                        "pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent to-transparent opacity-55 group-hover:opacity-100 transition-opacity duration-300",
                        accent.line
                      )}
                    />

                    {/* Subtle schematic SVG corner pattern */}
                    <svg
                      aria-hidden="true"
                      viewBox="0 0 180 110"
                      fill="none"
                      className="pointer-events-none absolute top-0 right-0 w-44 h-28 opacity-[0.14] group-hover:opacity-[0.28] transition-opacity duration-500"
                    >
                      <path
                        d="M180 18 H120 L98 40 H48"
                        stroke={accent.stroke}
                        strokeWidth="1"
                      />
                      <path
                        d="M180 54 H138 L118 74 H82"
                        stroke={accent.stroke}
                        strokeWidth="1"
                        strokeDasharray="3 4"
                      />
                      <circle cx="48" cy="40" r="2.5" fill={accent.stroke} />
                      <circle cx="82" cy="74" r="2" fill={accent.stroke} />
                      <circle cx="120" cy="18" r="2" fill={accent.stroke} />
                    </svg>

                    <div className="relative z-10">
                      {/* Top Meta Row */}
                      <div className="flex items-center justify-between gap-3 mb-5">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-mono text-slate-600">
                            PRJ//0{index + 1}
                          </span>
                          <span
                            className={cn(
                              "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono",
                              accent.badge
                            )}
                          >
                            <span
                              className={cn("h-1.5 w-1.5 rounded-full", accent.dot)}
                            />
                            {project.category}
                          </span>
                        </div>
                        <span className="text-xs font-mono text-slate-500">
                          {project.year}
                        </span>
                      </div>

                      {/* Title & Tagline */}
                      <h3 className="text-xl sm:text-2xl font-semibold tracking-tight text-white group-hover:text-cyan-200 transition-colors">
                        {project.title}
                      </h3>
                      <p className="mt-2 text-sm text-cyan-300 font-medium">
                        {project.tagline}
                      </p>
                      <p className="mt-3 text-sm text-slate-300/85 leading-relaxed line-clamp-3">
                        {project.description}
                      </p>

                      {/* Key Metrics Chips */}
                      <div className="mt-5 flex flex-wrap gap-2">
                        {project.metrics.map((metric) => (
                          <span
                            key={metric}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.14] bg-white/[0.06] px-2.5 py-1 text-[11px] font-mono text-slate-100"
                          >
                            <Layers className="h-3 w-3 text-cyan-300" />
                            {metric}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Footer: Tech Stack + Actions */}
                    <div className="relative z-10 mt-6 pt-5 border-t border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex flex-wrap gap-1.5">
                        {project.techStack.slice(0, 4).map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] font-mono text-slate-400"
                          >
                            {tech}
                          </span>
                        ))}
                        {project.techStack.length > 4 && (
                          <span className="rounded-md bg-white/[0.04] px-2 py-0.5 text-[11px] font-mono text-slate-500">
                            +{project.techStack.length - 4}
                          </span>
                        )}
                      </div>

                      <div
                        className="flex items-center gap-2 shrink-0"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} GitHub`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-slate-300 hover:text-white hover:border-white/25 transition-colors"
                          >
                            <GitHubIcon className="h-3.5 w-3.5" />
                          </a>
                        )}
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label={`${project.title} Live Demo`}
                            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-emerald-400/35 bg-emerald-400/10 px-2.5 text-[11px] font-mono text-emerald-200 hover:bg-emerald-400/20 hover:border-emerald-300/55 transition-colors"
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                            <span>Live</span>
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        )}
                        <button
                          type="button"
                          onClick={() => setActiveProject(project)}
                          className="inline-flex items-center gap-1 rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-3 py-1.5 text-xs font-medium text-cyan-200 hover:bg-cyan-400/20 transition-colors cursor-pointer"
                        >
                          Details
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </SpotlightCard>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      </div>

      {/* Interactive Project Detail Modal */}
      <AnimatePresence>
        {activeProject && (
          <motion.div
            data-lenis-prevent
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-md p-4 sm:p-6"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="project-modal-title"
              data-lenis-prevent
              initial={{ opacity: 0, scale: 0.95, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-2xl max-h-[88dvh] overflow-y-auto overscroll-contain rounded-2xl border border-white/[0.14] bg-[#0b0e16] p-5 sm:p-8 shadow-[0_24px_80px_rgba(0,0,0,0.75)]"
            >
              <button
                type="button"
                aria-label="Close modal"
                onClick={() => setActiveProject(null)}
                className="absolute top-5 right-5 flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/[0.04] text-slate-400 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-mono",
                    ACCENT_MAP[activeProject.accentColor].badge
                  )}
                >
                  <FolderGit2 className="h-3 w-3" />
                  {activeProject.category}
                </span>
                <span className="text-xs font-mono text-slate-500">
                  {activeProject.year} • {activeProject.role}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-50 pr-10"
              >
                {activeProject.title}
              </h3>
              <p className="mt-2 text-sm sm:text-base text-cyan-300/90 font-medium">
                {activeProject.tagline}
              </p>

              <p className="mt-4 text-sm sm:text-base text-slate-300 leading-relaxed">
                {activeProject.description}
              </p>

              {/* Metrics */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeProject.metrics.map((metric) => (
                  <div
                    key={metric}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-mono text-slate-200"
                  >
                    {metric}
                  </div>
                ))}
              </div>

              {/* Engineering Highlights */}
              <div className="mt-6">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-3">
                  Architecture &amp; Engineering Highlights
                </h4>
                <ul className="space-y-2.5">
                  {activeProject.highlights.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-sm text-slate-300 leading-relaxed"
                    >
                      <CheckCircle2 className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Full Stack Chips */}
              <div className="mt-6">
                <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                  Technologies Used
                </h4>
                <div className="flex flex-wrap gap-2">
                  {activeProject.techStack.map((tech) => (
                    <span
                      key={tech}
                      className="rounded-lg border border-white/[0.08] bg-white/[0.04] px-3 py-1 text-xs font-mono text-slate-200"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="mt-8 pt-5 border-t border-white/[0.08] flex flex-wrap items-center gap-3">
                {activeProject.liveUrl && (
                  <a
                    href={activeProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-950 hover:bg-cyan-100 transition-colors"
                  >
                    Visit Live App
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                {activeProject.githubUrl && (
                  <a
                    href={activeProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl border border-white/[0.12] bg-white/[0.04] px-4 py-2.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08] transition-colors"
                  >
                    <GitHubIcon className="h-3.5 w-3.5" />
                    View Source
                  </a>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
