"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

import { trackAdviceEvent } from "../../components/advice/AdviceTracker";
import { focusRing } from "../../components/site/ui";
import { normalisePostcode } from "../../lib/postcodes";

const field = `w-full rounded-2xl border-[1.5px] border-brand-line bg-white px-4 py-3.5 text-base text-brand-charcoal transition-colors duration-150 placeholder:text-brand-muted/70 focus:border-brand-sage ${focusRing}`;
const label = "mb-1.5 block text-sm font-semibold text-brand-charcoal";
const EMAIL = /.+@.+\..+/;

/**
 * Bristol care home enquiry. One short form that emails Adam through /api/contact
 * (flagged careHome), so it reads like any other enquiry and nothing is created in Splose
 * until visits are agreed.
 */
export default function CareHomeEnquiry() {
  const [home, setHome] = useState("");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [postcode, setPostcode] = useState("");
  const [residents, setResidents] = useState("");
  const [day, setDay] = useState("");
  const [notes, setNotes] = useState("");
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const honeypot = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    openedAt.current = Date.now();
    trackAdviceEvent("enquiry_start", { form: "care_home" });
  }, []);

  useEffect(() => {
    if (sent) heading.current?.focus();
  }, [sent]);

  const ready =
    home.trim() !== "" && name.trim() !== "" && EMAIL.test(email.trim()) && phone.trim() !== "" && postcode.trim() !== "";

  async function send() {
    if (!ready || sending) return;
    setSending(true);
    setError(null);
    const code = normalisePostcode(postcode);
    const lines = [
      "Care home enquiry",
      `Home or service: ${home.trim()}`,
      `Contact: ${name.trim()}`,
      `Phone: ${phone.trim()}`,
      `Postcode: ${code}`,
      `Roughly how many residents: ${residents.trim() || "Not provided"}`,
      `Preferred day: ${day.trim() || "Not provided"}`,
      `Notes: ${notes.trim() || "None"}`,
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
          careHome: true,
          message: lines.join("\n"),
          website: honeypot.current?.value ?? "",
          startedAt: openedAt.current,
        }),
      });
      if (!response.ok) throw new Error("Failed to send enquiry.");
      setSent(true);
      trackAdviceEvent("generate_lead", {
        method: "enquiry_form",
        service_location: "bristol",
        lead_type: "care_home_enquiry",
      });
    } catch {
      trackAdviceEvent("enquiry_error", { reason: "send_failed", form: "care_home" });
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
          Adam will be in touch within 24 to 48 hours. Once visits are agreed, we&apos;ll send a short patient document for each resident.
        </p>
        <p className="mt-8 text-sm text-brand-muted">
          <Link href="/supported-living-foot-care" className={`font-semibold text-brand-sageDark underline-offset-4 hover:underline ${focusRing}`}>
            Back to care homes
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

      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-brand-sageDark">Care homes in Bristol</p>
      <h1 className="mt-3 font-heading text-[2rem] font-bold leading-[1.08] tracking-[-0.03em] text-brand-charcoal">
        Tell us about <span className="text-brand-sage">your home.</span>
      </h1>
      <p className="mt-3 text-base leading-relaxed text-brand-muted">
        A few details and Adam will get back to you. You don&apos;t need to know which residents yet.
      </p>

      <div className="mt-7 grid gap-4">
        <div>
          <label htmlFor="ch-home" className={label}>Home or service name</label>
          <input id="ch-home" className={field} value={home} onChange={(e) => setHome(e.target.value)} autoComplete="organization" required />
        </div>
        <div>
          <label htmlFor="ch-name" className={label}>Your name and role</label>
          <input id="ch-name" className={field} value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" placeholder="Jane Okoro, manager" required />
        </div>
        <div>
          <label htmlFor="ch-email" className={label}>Email</label>
          <input id="ch-email" type="email" className={field} value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required />
        </div>
        <div>
          <label htmlFor="ch-phone" className={label}>Phone</label>
          <input id="ch-phone" type="tel" className={field} value={phone} onChange={(e) => setPhone(e.target.value)} autoComplete="tel" required />
        </div>
        <div>
          <label htmlFor="ch-postcode" className={label}>Home&apos;s postcode</label>
          <input id="ch-postcode" className={`${field} uppercase`} value={postcode} onChange={(e) => setPostcode(e.target.value)} autoComplete="postal-code" required />
        </div>
        <div>
          <label htmlFor="ch-residents" className={label}>Roughly how many residents?</label>
          <input id="ch-residents" className={field} value={residents} onChange={(e) => setResidents(e.target.value)} placeholder="6 to 8" />
        </div>
        <div>
          <label htmlFor="ch-day" className={label}>Preferred day</label>
          <input id="ch-day" className={field} value={day} onChange={(e) => setDay(e.target.value)} placeholder="First Friday of the month" />
        </div>
        <div>
          <label htmlFor="ch-notes" className={label}>Anything we should know? <span className="font-normal text-brand-muted">Optional</span></label>
          <textarea id="ch-notes" rows={3} className={field} value={notes} onChange={(e) => setNotes(e.target.value)} />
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
        {sending ? "Sending…" : "Send enquiry"}
      </button>
      <p className="mt-4 text-center text-xs leading-5 text-brand-muted">
        We only use these details to reply to you. Please don&apos;t include residents&apos; names here.
      </p>
    </form>
  );
}
