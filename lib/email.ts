import "server-only";
import { PRIVATE_SESSIONS, SITE_CONFIG } from "@/lib/content";

/**
 * Optional notification emails via Resend (https://resend.com).
 * If RESEND_API_KEY / EMAIL_FROM aren't set, emails are skipped silently —
 * everything else keeps working. Login-link emails are sent by Supabase, not here.
 */
async function send(to: string | string[], subject: string, html: string) {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM;
  if (!key || !from) return;
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from, to, subject, html }),
    });
    if (!res.ok) console.warn(`[email] "${subject}" failed: ${res.status} ${await res.text()}`);
  } catch (err) {
    console.warn(`[email] "${subject}" failed:`, err);
  }
}

function adminInbox() {
  return process.env.ADMIN_NOTIFY_EMAIL || null;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** "Tue 14 Jan, 18:30 (Europe/London)" */
export function formatInRobiaZone(iso: string) {
  const tz = PRIVATE_SESSIONS.timezone;
  const t = new Intl.DateTimeFormat("en-GB", {
    timeZone: tz,
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(iso));
  return `${t} (${tz.replace(/_/g, " ")} time)`;
}

function layout(body: string) {
  return `<div style="font-family:Georgia,serif;color:#2C4A2E;max-width:520px;margin:auto;padding:24px">
  <p style="font-size:20px;margin:0 0 20px">${esc(SITE_CONFIG.siteName)}</p>
  ${body}
  <p style="color:#6B6560;font-size:13px;margin-top:28px">Questions? Reply to this email or write to ${esc(SITE_CONFIG.contactEmail)}.</p>
</div>`;
}

export async function notifyAdmin(subject: string, lines: string[]) {
  const to = adminInbox();
  if (!to) return;
  await send(to, subject, layout(lines.map((l) => `<p style="margin:0 0 8px">${esc(l)}</p>`).join("")));
}

export async function emailBookingConfirmed(to: string, kindLabel: string, startsAt: string) {
  await send(
    to,
    `Booked: your ${kindLabel} with Robia`,
    layout(`<p>Your <strong>${esc(kindLabel)}</strong> is booked for:</p>
<p style="font-size:18px"><strong>${esc(formatInRobiaZone(startsAt))}</strong></p>
<p>Robia will send your meeting link before the session. You can see your bookings — or cancel up to 24 hours before — in your student area.</p>`)
  );
}

export async function emailBookingCancelled(to: string, kindLabel: string, startsAt: string, byAdmin: boolean) {
  await send(
    to,
    `Cancelled: your ${kindLabel} on ${formatInRobiaZone(startsAt)}`,
    layout(`<p>Your ${esc(kindLabel)} on <strong>${esc(formatInRobiaZone(startsAt))}</strong> has been cancelled${byAdmin ? " by Robia" : ""}.</p>
<p>The session has been returned to your account, so you can pick a new time from your student area.</p>`)
  );
}

export async function emailMeetingLink(to: string, kindLabel: string, startsAt: string, link: string) {
  await send(
    to,
    `Your meeting link for ${formatInRobiaZone(startsAt)}`,
    layout(`<p>Here’s the link for your ${esc(kindLabel)} on <strong>${esc(formatInRobiaZone(startsAt))}</strong>:</p>
<p><a href="${esc(link)}" style="color:#7A5C3F">${esc(link)}</a></p>`)
  );
}
