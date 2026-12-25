import { NextResponse } from "next/server";

interface ContactPayload {
  name?: unknown;
  email?: unknown;
  linkedin?: unknown;
  subject?: unknown;
  message?: unknown;
  website?: unknown; // Invisible honeypot field
}

const MAX_BODY_BYTES = 16_384;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 5;
const rateBuckets = new Map<string, number[]>();

const EMAIL_REGEX =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/;
const LINKEDIN_HOST_REGEX = /^(?:[a-z0-9-]+\.)?linkedin\.com$/i;
const LINKEDIN_HANDLE_REGEX = /^[a-zA-Z0-9][a-zA-Z0-9._-]{1,99}$/;
const DISCORD_WEBHOOK_REGEX =
  /^https:\/\/(?:canary\.|ptb\.)?discord(?:app)?\.com\/api\/webhooks\/\d+\/[A-Za-z0-9_-]+(?:\?[^\s]*)?$/;

function stripControlChars(value: string, preserveNewlines = false): string {
  const normalized = value.replace(/\r\n?/g, "\n").replace(/\u0000/g, "");
  return preserveNewlines
    ? normalized.replace(/[\u0001-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    : normalized.replace(/[\u0001-\u001F\u007F]/g, " ");
}

function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first.slice(0, 64);
  }
  return request.headers.get("x-real-ip")?.trim().slice(0, 64) || "unknown";
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const cutoff = now - RATE_WINDOW_MS;

  if (rateBuckets.size > 500) {
    for (const [key, stamps] of rateBuckets) {
      const recent = stamps.filter((t) => t > cutoff);
      if (recent.length === 0) rateBuckets.delete(key);
      else rateBuckets.set(key, recent);
    }
  }

  const timestamps = (rateBuckets.get(ip) ?? []).filter((t) => t > cutoff);
  if (timestamps.length >= RATE_LIMIT_MAX) {
    rateBuckets.set(ip, timestamps);
    return false;
  }
  timestamps.push(now);
  rateBuckets.set(ip, timestamps);
  return true;
}

function normalizeLinkedInUrl(raw: string): string | null {
  if (!raw) return "";

  const cleaned = raw.trim();
  if (cleaned.length > 200) return null;

  if (LINKEDIN_HANDLE_REGEX.test(cleaned)) {
    return `https://www.linkedin.com/in/${cleaned}`;
  }

  let candidate = cleaned;
  if (!/^https?:\/\//i.test(candidate)) {
    if (!candidate.toLowerCase().includes("linkedin.com")) {
      return null;
    }
    candidate = `https://${candidate.replace(/^\/+/, "")}`;
  }

  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
      return null;
    }
    if (!LINKEDIN_HOST_REGEX.test(parsed.hostname)) {
      return null;
    }
    if (
      !parsed.pathname.startsWith("/in/") &&
      !parsed.pathname.startsWith("/pub/") &&
      !parsed.pathname.startsWith("/company/")
    ) {
      return null;
    }
    return `https://www.linkedin.com${parsed.pathname.replace(/\/+$/, "")}`;
  } catch {
    return null;
  }
}

export async function POST(request: Request) {
  try {
    const contentType = request.headers.get("content-type") ?? "";
    if (!contentType.toLowerCase().includes("application/json")) {
      return NextResponse.json(
        { error: "Unsupported content type." },
        { status: 415 }
      );
    }

    const contentLengthHeader = request.headers.get("content-length");
    if (contentLengthHeader) {
      const len = Number(contentLengthHeader);
      if (Number.isFinite(len) && len > MAX_BODY_BYTES) {
        return NextResponse.json(
          { error: "Payload too large." },
          { status: 413 }
        );
      }
    }

    const rawText = await request.text();
    if (rawText.length > MAX_BODY_BYTES) {
      return NextResponse.json(
        { error: "Payload too large." },
        { status: 413 }
      );
    }

    let body: ContactPayload;
    try {
      body = JSON.parse(rawText) as ContactPayload;
    } catch {
      return NextResponse.json(
        { error: "Malformed request payload." },
        { status: 400 }
      );
    }

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request payload." },
        { status: 400 }
      );
    }

    // Silent honeypot drop for automated spam bots
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json(
        { ok: true, message: "Message sent! I'll get back to you soon." },
        { status: 200 }
      );
    }

    const clientIp = getClientIp(request);
    if (!checkRateLimit(clientIp)) {
      return NextResponse.json(
        {
          error:
            "Too many messages sent recently. Please wait a few minutes or use the mail client link below.",
          fallbackMailto: true,
        },
        { status: 429 }
      );
    }

    if (
      typeof body.name !== "string" ||
      typeof body.email !== "string" ||
      typeof body.message !== "string" ||
      (body.linkedin !== undefined && typeof body.linkedin !== "string") ||
      (body.subject !== undefined && typeof body.subject !== "string")
    ) {
      return NextResponse.json(
        { error: "Invalid field format." },
        { status: 400 }
      );
    }

    const name = stripControlChars(body.name).trim();
    const email = stripControlChars(body.email).trim();
    const linkedinRaw = stripControlChars(body.linkedin ?? "").trim();
    const subject =
      stripControlChars(body.subject ?? "").trim() || "Portfolio Note";
    const message = stripControlChars(body.message, true).trim();

    if (name.length < 2 || name.length > 80) {
      return NextResponse.json(
        { error: "Please enter a name between 2 and 80 characters." },
        { status: 400 }
      );
    }

    if (
      email.length > 160 ||
      email.includes("..") ||
      !EMAIL_REGEX.test(email)
    ) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    const normalizedLinkedin = normalizeLinkedInUrl(linkedinRaw);
    if (normalizedLinkedin === null) {
      return NextResponse.json(
        {
          error:
            "Please enter a valid LinkedIn profile URL (e.g. linkedin.com/in/username).",
        },
        { status: 400 }
      );
    }

    if (subject.length > 150) {
      return NextResponse.json(
        { error: "Subject must be 150 characters or fewer." },
        { status: 400 }
      );
    }

    if (message.length < 10 || message.length > 2000) {
      return NextResponse.json(
        { error: "Message must be between 10 and 2000 characters." },
        { status: 400 }
      );
    }

    const discordWebhookUrl = process.env.DISCORD_WEBHOOK_URL?.trim();
    if (!discordWebhookUrl || !DISCORD_WEBHOOK_REGEX.test(discordWebhookUrl)) {
      return NextResponse.json(
        {
          error:
            "Message relay is not configured yet. Please use the mail client link below.",
          fallbackMailto: true,
        },
        { status: 503 }
      );
    }

    const fields = [
      { name: "Name", value: name.slice(0, 80), inline: true },
      { name: "Reply Email", value: email.slice(0, 160), inline: true },
    ];
    if (normalizedLinkedin) {
      fields.push({
        name: "LinkedIn Profile",
        value: normalizedLinkedin.slice(0, 200),
        inline: false,
      });
    }

    const discordRes = await fetch(discordWebhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      signal: AbortSignal.timeout(8000),
      body: JSON.stringify({
        username: "Portfolio Inbox",
        allowed_mentions: { parse: [] },
        embeds: [
          {
            title: `New Note: ${subject.slice(0, 150)}`,
            description: message.slice(0, 2000),
            color: 0x22d3ee,
            fields,
            timestamp: new Date().toISOString(),
          },
        ],
      }),
    });

    if (!discordRes.ok) {
      console.error(
        "[Portfolio Contact] Discord webhook error status:",
        discordRes.status
      );
      return NextResponse.json(
        {
          error:
            "Could not deliver message right now. Please try the mail client link below.",
          fallbackMailto: true,
        },
        { status: 502 }
      );
    }

    return NextResponse.json(
      {
        ok: true,
        message: "Message sent! I'll get back to you soon.",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("[Portfolio Contact] Unexpected error:", error);
    return NextResponse.json(
      {
        error:
          "Something went wrong while sending. Please try the mail client link below.",
        fallbackMailto: true,
      },
      { status: 500 }
    );
  }
}
