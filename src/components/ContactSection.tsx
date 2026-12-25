"use client";

import { useState, type FormEvent } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  Loader2,
  Mail,
  MapPin,
  Send,
} from "lucide-react";
import { portfolioData } from "@/data/portfolio";
import { SpotlightCard } from "@/components/SpotlightCard";
import { SectionHeading } from "@/components/SectionHeading";
import {
  GitHubIcon,
  LeetCodeIcon,
  LinkedInIcon,
} from "@/components/SocialIcons";
import { MagneticWrapper } from "@/components/MagneticWrapper";

export function ContactSection() {
  const { profile, projects } = portfolioData;
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    linkedin: "",
    subject: "",
    message: "",
    website: "", // Invisible honeypot
  });
  const [status, setStatus] = useState<
    "idle" | "submitting" | "success" | "error"
  >("idle");
  const [feedback, setFeedback] = useState("");
  const [showMailtoFallback, setShowMailtoFallback] = useState(false);

  const isValidLinkedinInput = (raw: string) => {
    const val = raw.trim();
    if (!val) return true;
    if (val.length > 200) return false;
    if (/^[a-zA-Z0-9][a-zA-Z0-9._-]{1,99}$/.test(val)) return true;
    try {
      const candidate = /^https?:\/\//i.test(val)
        ? val
        : val.toLowerCase().includes("linkedin.com")
        ? `https://${val.replace(/^\/+/, "")}`
        : "";
      if (!candidate) return false;
      const parsed = new URL(candidate);
      return (
        (parsed.protocol === "https:" || parsed.protocol === "http:") &&
        /^(?:[a-z0-9-]+\.)?linkedin\.com$/i.test(parsed.hostname) &&
        (parsed.pathname.startsWith("/in/") ||
          parsed.pathname.startsWith("/pub/") ||
          parsed.pathname.startsWith("/company/"))
      );
    } catch {
      return false;
    }
  };

  const buildMailtoHref = () => {
    const params = new URLSearchParams();
    const safeSubject = formData.subject
      .replace(/[\r\n\u0000-\u001F\u007F]/g, " ")
      .trim()
      .slice(0, 150);
    if (safeSubject) {
      params.set("subject", safeSubject);
    }
    const cleanLinkedin = formData.linkedin
      .replace(/[\r\n\u0000-\u001F\u007F]/g, "")
      .trim()
      .slice(0, 200);
    const bodyLines = [
      formData.message.trim().slice(0, 1500),
      formData.name.trim() ? `\n— ${formData.name.trim().slice(0, 80)}` : "",
      cleanLinkedin && isValidLinkedinInput(cleanLinkedin)
        ? `LinkedIn: ${cleanLinkedin}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
    if (bodyLines) {
      params.set("body", bodyLines);
    }
    const query = params.toString();
    return `mailto:${profile.email}${query ? `?${query}` : ""}`;
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.location.href = `mailto:${profile.email}`;
    }
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();

    const name = formData.name.trim();
    const email = formData.email.trim();
    const linkedin = formData.linkedin.trim();
    const subject = formData.subject.trim();
    const message = formData.message.trim();

    if (name.length < 2 || name.length > 80) {
      setStatus("error");
      setFeedback("Please enter a name between 2 and 80 characters.");
      return;
    }
    if (
      email.length > 160 ||
      email.includes("..") ||
      !/^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(
        email
      )
    ) {
      setStatus("error");
      setFeedback("Please enter a valid email address.");
      return;
    }
    if (!isValidLinkedinInput(linkedin)) {
      setStatus("error");
      setFeedback(
        "Please enter a valid LinkedIn profile URL (e.g. linkedin.com/in/username)."
      );
      return;
    }
    if (subject.length > 150) {
      setStatus("error");
      setFeedback("Subject must be 150 characters or fewer.");
      return;
    }
    if (message.length < 10 || message.length > 2000) {
      setStatus("error");
      setFeedback("Message must be between 10 and 2000 characters.");
      return;
    }

    setStatus("submitting");
    setFeedback("");
    setShowMailtoFallback(false);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      const data = (await res.json()) as {
        error?: string;
        message?: string;
        fallbackMailto?: boolean;
      };

      if (!res.ok) {
        setStatus("error");
        setFeedback(data.error ?? "Something went wrong. Please try again.");
        setShowMailtoFallback(Boolean(data.fallbackMailto));
        return;
      }

      setStatus("success");
      setFeedback(data.message ?? "Message sent! I'll get back to you soon.");
      window.dispatchEvent(
        new CustomEvent("ghost:contact-delivered", {
          detail: { name: formData.name.trim() },
        })
      );
      setFormData({
        name: "",
        email: "",
        linkedin: "",
        subject: "",
        message: "",
        website: "",
      });
    } catch {
      setStatus("error");
      setFeedback("Network error. Please use the mail client link below.");
      setShowMailtoFallback(true);
    }
  };

  const handleResetBox = () => {
    setFormData({
      name: "",
      email: "",
      linkedin: "",
      subject: "",
      message: "",
      website: "",
    });
    setFeedback("");
    setShowMailtoFallback(false);
    setStatus("idle");
  };

  const liveDemos = projects.filter((p) => Boolean(p.liveUrl));

  return (
    <section id="contact" className="py-16 sm:py-24 lg:py-28 px-4 sm:px-6 scroll-mt-20">
      <div className="mx-auto max-w-6xl">
        <SectionHeading
          eyebrow="Connect & Profiles"
          title="Contact & Online Profiles"
          description="Reach out via email or the contact form below, or explore my code, problem-solving profile, live apps, and research links."
          accent="white"
        />

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          {/* Left Column: Direct Email, Profiles & Live Websites */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.04 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex flex-col gap-5"
          >
            <SpotlightCard className="p-5 sm:p-7 flex-1 flex flex-col justify-between">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3 py-1 text-[11px] sm:text-xs font-mono text-emerald-300 mb-5 max-w-full">
                  <span className="h-2 w-2 shrink-0 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="truncate">
                    {profile.location} • {profile.timezone}
                  </span>
                </div>

                <h3 className="text-xl sm:text-2xl font-semibold text-slate-50">
                  Let&apos;s build something impactful.
                </h3>
                <p className="mt-3 text-sm text-slate-400 leading-relaxed">
                  Always happy to chat about distributed backend systems,
                  AI/LLMs, full-stack engineering, or research collaborations.
                </p>

                {/* Copyable Email Box */}
                <div className="mt-6 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                  <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-1.5">
                    Email
                  </div>
                  <div className="flex items-center justify-between gap-2 sm:gap-3 min-w-0">
                    <a
                      href={`mailto:${profile.email}`}
                      className="inline-flex min-w-0 items-center gap-2 text-xs sm:text-sm font-mono text-cyan-300 hover:text-cyan-200 truncate"
                    >
                      <Mail className="h-4 w-4 shrink-0" />
                      <span className="truncate">{profile.email}</span>
                    </a>
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      aria-label="Copy email address"
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.1] transition-colors shrink-0 cursor-pointer"
                    >
                      {copied ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                          <span className="text-emerald-300">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="mt-3.5 flex items-center gap-2 text-xs font-mono text-slate-400">
                  <MapPin className="h-3.5 w-3.5 text-cyan-400/80" />
                  <span>{profile.availability}</span>
                </div>
              </div>

              {/* Dedicated Profiles Grid (LinkedIn, GitHub, LeetCode, Email) */}
              <div className="mt-7 pt-6 border-t border-white/[0.08]">
                <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-3">
                  Profiles &amp; Links
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <a
                    href={profile.socials.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/35 hover:bg-cyan-400/[0.06] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <LinkedInIcon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-cyan-300 transition-colors" />
                      <span className="truncate">LinkedIn</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-cyan-300 transition-colors" />
                  </a>

                  <a
                    href={profile.socials.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-cyan-400/35 hover:bg-cyan-400/[0.06] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <GitHubIcon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-cyan-300 transition-colors" />
                      <span className="truncate">GitHub</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-cyan-300 transition-colors" />
                  </a>

                  <a
                    href={profile.socials.leetcode}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-amber-400/35 hover:bg-amber-400/[0.06] transition-colors"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <LeetCodeIcon className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-amber-300 transition-colors" />
                      <span className="truncate">LeetCode</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-amber-300 transition-colors" />
                  </a>

                  <a
                    href={`mailto:${profile.email}`}
                    className="group flex items-center justify-between rounded-xl border border-white/[0.08] bg-white/[0.03] px-3.5 py-2.5 text-xs font-medium text-slate-200 hover:border-emerald-400/35 hover:bg-emerald-400/[0.06] transition-all"
                  >
                    <span className="inline-flex items-center gap-2 min-w-0">
                      <Mail className="h-4 w-4 shrink-0 text-slate-400 group-hover:text-emerald-300 transition-colors" />
                      <span className="truncate">Send Email</span>
                    </span>
                    <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-slate-500 group-hover:text-emerald-300 transition-colors" />
                  </a>
                </div>

                {/* Live Deployed Websites Quick Links */}
                {liveDemos.length > 0 && (
                  <div className="mt-4 pt-4 border-t border-white/[0.06]">
                    <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-2.5">
                      Live Websites
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {liveDemos.map((proj) => (
                        <a
                          key={proj.id}
                          href={proj.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-xs font-mono text-slate-300 hover:border-cyan-400/35 hover:text-cyan-200 transition-colors"
                        >
                          <span>{proj.title}</span>
                          <ExternalLink className="h-3 w-3 opacity-75" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </SpotlightCard>
          </motion.div>

          {/* Right Column: Interactive Contact Form */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.04 }}
            transition={{
              duration: 0.24,
              delay: 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="lg:col-span-7"
          >
            <SpotlightCard className="p-5 sm:p-8 h-full">
              <AnimatePresence mode="wait">
                {status === "success" ? (
                  <motion.div
                    key="contact-sent-card"
                    initial={{ opacity: 0, scale: 0.96, y: 8 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: -8 }}
                    transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                    className="flex h-full min-h-[360px] flex-col items-center justify-center text-center px-4 py-8"
                  >
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{
                        type: "spring",
                        stiffness: 320,
                        damping: 20,
                        delay: 0.08,
                      }}
                      className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-emerald-400/35 bg-emerald-400/15 text-emerald-300 shadow-[0_0_28px_rgba(52,211,153,0.22)]"
                    >
                      <CheckCircle2 className="h-8 w-8" />
                    </motion.div>

                    <h3 className="text-2xl font-semibold text-white">
                      Message Delivered
                    </h3>
                    <p className="mt-2.5 max-w-sm text-sm text-slate-300 leading-relaxed">
                      {feedback}
                    </p>

                    <motion.button
                      type="button"
                      onClick={handleResetBox}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.97 }}
                      className="mt-7 inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/[0.06] px-5 py-2.5 text-xs font-medium text-white hover:bg-white/[0.12] hover:border-white/35 transition-colors cursor-pointer"
                    >
                      Send Another Message
                      <Send className="h-3.5 w-3.5" />
                    </motion.button>
                  </motion.div>
                ) : (
                  <motion.form
                    key="contact-form-box"
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.22 }}
                    noValidate
                    onSubmit={handleSubmit}
                    className="space-y-5"
                  >
                {/* Invisible anti-bot honeypot field */}
                <div aria-hidden="true" className="sr-only">
                  <label htmlFor="contact-website">Leave empty</label>
                  <input
                    id="contact-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={formData.website}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        website: e.target.value,
                      }))
                    }
                  />
                </div>

                {/* Enhanced Top Chat/Note Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-4">
                  <div>
                    <h3 className="text-lg sm:text-xl font-semibold tracking-tight text-white">
                      Send me a note
                    </h3>
                    <p className="mt-1 text-xs text-slate-400">
                      Say hi, share an opportunity, or drop a quick note straight to my inbox.
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-mono text-cyan-200 shrink-0">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Direct Ping
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2"
                    >
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      minLength={2}
                      maxLength={80}
                      autoComplete="name"
                      placeholder="Jane Doe"
                      value={formData.name}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          name: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-white/[0.16] bg-[#060911] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2"
                    >
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      maxLength={160}
                      autoComplete="email"
                      placeholder="jane@company.com"
                      value={formData.email}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-white/[0.16] bg-[#060911] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <div>
                    <label
                      htmlFor="contact-linkedin"
                      className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2"
                    >
                      LinkedIn Profile{" "}
                      <span className="text-slate-600 normal-case">(optional)</span>
                    </label>
                    <input
                      id="contact-linkedin"
                      name="linkedin"
                      type="url"
                      maxLength={200}
                      autoComplete="url"
                      placeholder="linkedin.com/in/your-profile"
                      value={formData.linkedin}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          linkedin: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-white/[0.16] bg-[#060911] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="contact-subject"
                      className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2"
                    >
                      Subject
                    </label>
                    <input
                      id="contact-subject"
                      name="subject"
                      type="text"
                      maxLength={150}
                      placeholder="SWE Opportunity / Collaboration"
                      value={formData.subject}
                      onChange={(e) =>
                        setFormData((prev) => ({
                          ...prev,
                          subject: e.target.value,
                        }))
                      }
                      className="w-full rounded-xl border border-white/[0.16] bg-[#060911] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="contact-message"
                      className="block text-xs font-mono uppercase tracking-wider text-slate-400"
                    >
                      Message
                    </label>
                    <span className="text-[10px] font-mono text-slate-500 tabular-nums">
                      {formData.message.length}/2000
                    </span>
                  </div>
                  <textarea
                    id="contact-message"
                    name="message"
                    required
                    minLength={10}
                    maxLength={2000}
                    rows={5}
                    placeholder="Tell me about the role, project, or idea..."
                    value={formData.message}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        message: e.target.value,
                      }))
                    }
                    className="w-full resize-none rounded-xl border border-white/[0.16] bg-[#060911] px-4 py-3 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400/70 focus:outline-none focus:ring-2 focus:ring-cyan-400/20 transition-colors"
                  />
                </div>

                <AnimatePresence mode="wait">
                  {status === "error" && (
                    <motion.div
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-4 py-3 text-xs text-rose-300"
                    >
                      <span>{feedback}</span>
                      {showMailtoFallback && (
                        <a
                          href={buildMailtoHref()}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-400/30 bg-rose-500/15 px-2.5 py-1 font-medium text-rose-200 hover:bg-rose-500/25 transition-colors shrink-0"
                        >
                          Open mail client
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                  <span className="text-xs text-slate-500">
                    Prefer your mail app?{" "}
                    <a
                      href={buildMailtoHref()}
                      className="text-cyan-300 hover:underline"
                    >
                      Open mail client
                    </a>
                  </span>

                  <MagneticWrapper strength={0.2}>
                    <motion.button
                      type="submit"
                      disabled={status === "submitting"}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="inline-flex items-center justify-center gap-2 rounded-xl bg-white px-6 py-3 text-sm font-semibold text-slate-950 shadow-[0_0_26px_rgba(255,255,255,0.2)] hover:bg-cyan-100 hover:shadow-[0_0_34px_rgba(34,211,238,0.38)] disabled:opacity-60 transition-all cursor-pointer"
                    >
                      {status === "submitting" ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          Send Message
                          <Send className="h-4 w-4" />
                        </>
                      )}
                    </motion.button>
                  </MagneticWrapper>
                </div>
                  </motion.form>
                )}
              </AnimatePresence>
            </SpotlightCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
