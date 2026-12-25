import { ArrowUp, Mail } from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import {
  GitHubIcon,
  LeetCodeIcon,
  LinkedInIcon,
} from "@/components/SocialIcons";

export function Footer() {
  const { profile } = portfolioData;

  return (
    <footer className="border-t border-white/[0.12] bg-[#0a0f1a]/90 px-4 sm:px-6 py-8">
      <div className="mx-auto max-w-6xl flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
        <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 font-mono">
          <span className="text-slate-300">{profile.name}</span>
          <span>•</span>
          <span>© 2026</span>
          <span>•</span>
          <span>{profile.location}</span>
        </div>

        <div className="flex items-center gap-2.5">
          <a
            href={profile.socials.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors"
          >
            <LinkedInIcon className="h-3.5 w-3.5" />
          </a>
          <a
            href={profile.socials.github}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors"
          >
            <GitHubIcon className="h-3.5 w-3.5" />
          </a>
          <a
            href={profile.socials.leetcode}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LeetCode"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-amber-400/35 hover:text-amber-200 transition-colors"
          >
            <LeetCodeIcon className="h-3.5 w-3.5" />
          </a>
          <a
            href={`mailto:${profile.email}`}
            aria-label="Email"
            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-white/[0.08] bg-white/[0.03] text-slate-400 hover:border-emerald-400/35 hover:text-emerald-200 transition-colors"
          >
            <Mail className="h-3.5 w-3.5" />
          </a>

          <a
            href="#top"
            className="ml-1 inline-flex items-center gap-1.5 rounded-full border border-white/[0.08] bg-white/[0.03] px-3.5 py-1.5 text-xs font-mono text-slate-300 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors"
          >
            Back to top
            <ArrowUp className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </footer>
  );
}
