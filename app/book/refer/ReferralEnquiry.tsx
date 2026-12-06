"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

import { trackAdviceEvent } from "../../components/advice/AdviceTracker";
import { focusRing } from "../../components/site/ui";
import { normalisePostcode } from "../../lib/postcodes";

const field = `w-full rounded-2xl border-[1.5px] border-brand-line bg-white px-4 py-3.5 text-base text-brand-charcoal transition-colors duration-150 placeholder:text-brand-muted/70 focus:border-brand-sage ${focusRing}`;
const label = "mb-1.5 block text-sm font-semibold text-brand-charcoal";
const EMAIL = /.+@.+\..+/;

/**
 * Bristol referral: a short heads-up for someone who thinks a person needs foot care.
 * The referrer doesn't need the person's details or their agreement yet. It emails Adam through
 * /api/contact (flagged bristolReferral); the person's records start later, in Splose, after a conversation.
 */
export default function ReferralEnquiry() {
  const searchParams = useSearchParams();
  const [name, setName] = useState("");
  const [organisation, setOrganisation] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [who, setWho] = useState("");
  const [postcode, setPostcode] = useState(normalisePostcode(searchParams.get("postcode") ?? ""));
  const [concern, setConcern] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const honeypot = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
    trackAdviceEvent("enquiry_start", { form: "bristol_referral" });
  }, []);

  useEffect(() => {
    if (sent) heading.current?.focus();
  }, [sent]);

  const ready =
    name.trim() !== "" && EMAIL.test(email.trim()) && phone.trim() !== "" && postcode.trim() !== "" && concern.trim() !== "";

  async function send() {
    if (!ready || sending) return;
    setSending(true);
    setError(null);
    const code = normalisePostcode(postcode);
    const lines = [
      "Referral",
      `Referrer: ${name.trim()}`,
      `Organisation: ${organisation.trim() || "Not provided"}`,
      `Phone: ${phone.trim()}`,
      `Who it's about: ${who.trim() || "Not provided"}`,
      `Postcode: ${code}`,
      `What's worrying them: ${concern.trim()}`,
    ];
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          location: "Bristol",
          postcode: code,
          referral: true,
          bristolReferral: true,
          message: lines.join("\n"),
          website: honeypot.current?.value ?? "",
          startedAt: openedAt.current,
        }),
      });
      if (!response.ok) throw new Error("Failed to send referral.");
      setSent(true);
      trackAdviceEvent("generate_lead", {
        method: "enquiry_form",
        service_location: "bristol",
        lead_type: "professional_referral",
      });
    } catch {
      trackAdviceEvent("enquiry_error", { reason: "send_failed", form: "bristol_referral" });
      setError("Something went wrong. Please try again, or call us instead.");
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    const first = name.trim().split(" ")[0];
    return (
      <div className="pt-4 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-sageDark text-white" aria-hidden="true">
          <Check className="h-7 w-7" strokeWidth={2.6} />
        </span>
        <h1
          ref={heading}
          tabIndex={-1}
          className="mt-6 font-heading text-[2.15rem] font-bold leading-[1.05] tracking-[-0.035em] text-brand-charcoal outline-none"
        >
          Thank you, <span className="text-brand-sage">{first || "and speak soon"}.</span>
        </h1>
        <p className="mx-auto mt-3 max-w-xs text-base leading-relaxed text-brand-muted">
          Adam will reply within 24 hours. He&apos;ll talk it through with you before contacting the person.
        </p>
        <p className="mt-8 text-sm text-brand-muted">
          <Link href="/" className={`font-semibold text-brand-sageDark underline-offset-4 hover:underline ${focusRing}`}>
            Back to the Foot+ home page
          </Link>
        </p>
      </div>
    );
  }

  return (
    <form
      data-clarity-mask="True"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void send();
      }}
    >
      {/* Spam trap: hidden from people and screen readers; bots tend to fill it in. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" defaultValue="" />
        </label>
      </div>

      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-sageDark">Referrals in Bristol</p>
      <h1 className="mt-3 font-heading text-[2rem] font-bold leading-[1.08] tracking-[-0.03em] text-brand-charcoal">
        Let Adam <span className="text-brand-sage">know.</span>
      </h1>
      <p className="mt-3 text-base leading-relaxed text-brand-muted">
        Tell us who might need help. You don&apos;t need all the details or their agreement yet. Adam will talk it through with you first.
      </p>

      <div className="mt-7 grid gap-4">
        <div>
          <label htmlFor="rf-name" className={label}>Your name and role</label>
          <input id="rf-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Sam Patel, support worker" required />
        </div>
        <div>
          <label htmlFor="rf-org" className={label}>Organisation <span className="font-normal text-brand-muted">Optional</span></label>
          <input id="rf-org" className={field} value={organisation} onChange={(e) => setOrganisation(e.target.value)} autoComplete="organization" />
        </div>
        <div>
          <label htmlFor="rf-email" className={label}>Email</label>
          <input id="rf-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </div>
        <div>
          <label htmlFor="rf-phone" className={label}>Phone</label>
          <input id="rf-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" required />
        </div>
        <div>
          <label htmlFor="rf-who" className={label}>Who is it about? <span className="font-normal text-brand-muted">First name or initials, optional</span></label>
          <input id="rf-who" className={field} value={who} onChange={(e) => setWho(e.target.value)} />
        </div>
        <div>
          <label htmlFor="rf-postcode" className={label}>Postcode where they live</label>
          <input id="rf-postcode" className={`${field} uppercase`} value={postcode} onChange={(e) => setPostcode(e.target.value)} autoComplete="postal-code" required />
        </div>
        <div>
          <label htmlFor="rf-concern" className={label}>What&apos;s worrying you?</label>
          <textarea id="rf-concern" rows={4} className={field} value={concern} onChange={(e) => setConcern(e.target.value)} placeholder="Nails are overgrown and they can't reach their feet." required />
        </div>
      </div>

      {error ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-700">{error}</p>
      ) : null}

      <button
        type="submit"
        disabled={!ready || sending}
        className={`mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-full bg-brand-sageDark px-6 text-lg font-semibold text-white transition-[background-color,opacity] duration-200 hover:bg-brand-sageDeep disabled:cursor-default disabled:opacity-35 disabled:hover:bg-brand-sageDark ${focusRing}`}
      >
        {sending ? "Sending…" : "Send to Adam"}
      </button>
      <p className="mt-4 text-center text-xs leading-5 text-brand-muted">
        Please don&apos;t include health details or full names here. Adam will ask for what he needs once you&apos;ve spoken.
      </p>
    </form>
  );
}
