"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";

import { trackAdviceEvent } from "../advice/AdviceTracker";
import { focusRing } from "../site/ui";
import { normalisePostcode, validateServicePostcode, type EnquiryLocation } from "../../lib/postcodes";
import { locationPhones } from "../../lib/site";

export type CareLocation = "bristol" | "southampton";

const PEOPLE: Record<CareLocation, { who: string; area: string; api: EnquiryLocation }> = {
  bristol: { who: "Adam", area: "Bristol", api: "Bristol" },
  southampton: { who: "Katie", area: "Southampton", api: "Southampton" },
};

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const field =
  "w-full rounded-[14px] bg-white px-4 py-3.5 text-base text-care-ink transition-shadow duration-150 focus:outline-none focus:ring-[3px] focus:ring-care-accent/40 aria-[invalid=true]:bg-red-50 aria-[invalid=true]:ring-2 aria-[invalid=true]:ring-red-700";
const label = "mb-1.5 block text-sm font-semibold text-care-ink";
const problem = "mt-1.5 text-sm font-semibold text-red-700";

type Fields = "home" | "postcode" | "residents" | "name" | "contact";
type Errors = Partial<Record<Fields, string>>;

/**
 * Care home enquiry for Bristol (Adam) and Southampton (Katie). Five short fields that email the practitioner
 * through /api/contact (flagged careHome), so it reads like any other enquiry and nothing is created in Splose
 * until visits are agreed. Used in the sheet on the care page and on the fallback page at
 * /supported-living-foot-care/enquire/[location].
 */
export default function CareEnquiryForm({
  location,
  layout,
  onClose,
}: {
  location: CareLocation;
  layout: "sheet" | "page";
  onClose?: () => void;
}) {
  const [loc, setLoc] = useState<CareLocation>(location);
  const [home, setHome] = useState("");
  const [postcode, setPostcode] = useState("");
  const [residents, setResidents] = useState("");
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [tried, setTried] = useState(false);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [failed, setFailed] = useState(false);

  const form = useRef<HTMLFormElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const openedAt = useRef(0);
  const heading = useRef<HTMLHeadingElement>(null);

  const person = PEOPLE[loc];
  const Heading = layout === "page" ? "h1" : "h2";

  useEffect(() => {
    openedAt.current = Date.now();
    trackAdviceEvent("enquiry_start", { form: "care_home", service_location: location });
  }, [location]);

  useEffect(() => {
    if (sent) heading.current?.focus();
  }, [sent]);

  // A Bristol postcode on Katie's card (or the reverse) gets a one-tap switch instead of a dead end.
  const checked = postcode.trim() ? validateServicePostcode(postcode, person.api) : null;
  const switchTo = checked && !checked.valid && checked.suggestedLocation ? checked.suggestedLocation : null;

  const trimmed = contact.trim();
  const isEmail = trimmed.includes("@");
  const phoneDigits = trimmed.replace(/\D/g, "");

  const errors: Errors = {};
  if (!home.trim()) errors.home = "Add the home or service name.";
  if (!postcode.trim()) errors.postcode = "Add the home's postcode.";
  else if (checked && !checked.valid) errors.postcode = checked.message;
  if (!residents.trim()) errors.residents = "Add a rough number. An estimate is fine.";
  if (!name.trim()) errors.name = "Add your name and role.";
  if (!trimmed) errors.contact = "Add an email or a phone number.";
  else if (isEmail ? !EMAIL.test(trimmed) : phoneDigits.length < 9) {
    errors.contact = isEmail ? "That email doesn't look right." : "That phone number looks too short.";
  }

  const show = (key: Fields) => (tried ? errors[key] : undefined);

  async function send() {
    setTried(true);
    if (Object.keys(errors).length > 0) {
      // Move to the first field that needs attention.
      window.requestAnimationFrame(() => form.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus());
      return;
    }
    if (sending) return;
    setSending(true);
    setFailed(false);
    const code = normalisePostcode(postcode);
    const lines = [
      "Care home enquiry",
      `Home or service: ${home.trim()}`,
      `Contact: ${name.trim()}`,
      `Email: ${isEmail ? trimmed : "Not given"}`,
      `Phone: ${isEmail ? "Not given" : trimmed}`,
      `Postcode: ${code}`,
      `Roughly how many residents: ${residents.trim()}`,
    ];
    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: isEmail ? trimmed : "",
          phone: isEmail ? "" : trimmed,
          location: person.api,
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
        service_location: loc,
        lead_type: "care_home_enquiry",
      });
    } catch {
      trackAdviceEvent("enquiry_error", { reason: "send_failed", form: "care_home", service_location: loc });
      setFailed(true);
    } finally {
      setSending(false);
    }
  }

  if (sent) {
    const first = name.trim().split(" ")[0];
    return (
      <div className="px-1 py-6 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-care-deep text-white" aria-hidden="true">
          <Check className="h-7 w-7" strokeWidth={2.6} />
        </span>
        <Heading
          ref={heading as React.RefObject<HTMLHeadingElement>}
          tabIndex={-1}
          className="mt-6 font-heading text-[2.15rem] font-bold leading-[1.05] tracking-[-0.035em] text-care-ink outline-none"
        >
          Thank you, <span className="text-care-accent">{first || "and speak soon"}.</span>
        </Heading>
        <p className="mx-auto mt-3 max-w-xs text-base leading-relaxed text-care-muted">
          {person.who} will be in touch within 24 to 48 hours. Once visits are agreed, we&apos;ll send a short patient document for each resident.
        </p>
        {onClose ? (
          <button
            type="button"
            onClick={onClose}
            className={`mt-8 min-h-12 rounded-[14px] bg-care-mist px-6 font-semibold text-care-deep transition-colors hover:bg-care-line ${focusRing}`}
          >
            Back to the page
          </button>
        ) : (
          <p className="mt-8 text-sm">
            <a href="/supported-living-foot-care" className={`font-semibold text-care-deep underline-offset-4 hover:underline ${focusRing}`}>
              Back to care homes
            </a>
          </p>
        )}
      </div>
    );
  }

  return (
    <form
      ref={form}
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

      <p className="text-[11px] font-semibold uppercase tracking-[0.26em] text-care-deep">Care homes in {person.area}</p>
      <Heading className="mt-3 font-heading text-[1.75rem] font-bold leading-[1.1] tracking-[-0.03em] text-care-ink md:text-[2rem]">
        {layout === "page" ? (
          <>
            Tell us about <span className="text-care-accent">your home.</span>
          </>
        ) : (
          <>
            Send {person.who} <span className="text-care-accent">an enquiry.</span>
          </>
        )}
      </Heading>
      {layout === "page" ? (
        <p className="mt-3 text-base leading-relaxed text-care-muted">
          A few details and {person.who} will get back to you. You don&apos;t need to know which residents yet.
        </p>
      ) : null}

      <div className="mt-6 grid gap-4">
        <div>
          <label htmlFor="ch-home" className={label}>Home or service name</label>
          <input
            id="ch-home"
            className={field}
            value={home}
            onChange={(e) => setHome(e.target.value)}
            autoComplete="organization"
            enterKeyHint="next"
            aria-invalid={show("home") ? true : undefined}
            aria-describedby={show("home") ? "ch-home-err" : undefined}
          />
          {show("home") ? <p id="ch-home-err" className={problem}>{errors.home}</p> : null}
        </div>

        <div>
          <label htmlFor="ch-postcode" className={label}>Home&apos;s postcode</label>
          <input
            id="ch-postcode"
            className={`${field} uppercase`}
            value={postcode}
            onChange={(e) => setPostcode(e.target.value)}
            autoComplete="postal-code"
            enterKeyHint="next"
            aria-invalid={show("postcode") || switchTo ? true : undefined}
            aria-describedby="ch-postcode-msg"
          />
          <div id="ch-postcode-msg" aria-live="polite">
            {switchTo ? (
              <p className={problem}>
                {checked && !checked.valid ? checked.message : ""}{" "}
                <button
                  type="button"
                  onClick={() => setLoc(switchTo === "Bristol" ? "bristol" : "southampton")}
                  className={`font-semibold text-care-deep underline underline-offset-4 ${focusRing}`}
                >
                  Send it to {PEOPLE[switchTo === "Bristol" ? "bristol" : "southampton"].who} instead
                </button>
              </p>
            ) : show("postcode") ? (
              <p className={problem}>{errors.postcode}</p>
            ) : null}
          </div>
        </div>

        <div>
          <label htmlFor="ch-residents" className={label}>Roughly how many residents?</label>
          <input
            id="ch-residents"
            className={field}
            value={residents}
            onChange={(e) => setResidents(e.target.value)}
            enterKeyHint="next"
            aria-invalid={show("residents") ? true : undefined}
            aria-describedby={show("residents") ? "ch-residents-err" : undefined}
          />
          {show("residents") ? <p id="ch-residents-err" className={problem}>{errors.residents}</p> : null}
        </div>

        <div>
          <label htmlFor="ch-name" className={label}>Your name and role</label>
          <input
            id="ch-name"
            className={field}
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            enterKeyHint="next"
            aria-invalid={show("name") ? true : undefined}
            aria-describedby={show("name") ? "ch-name-err" : undefined}
          />
          {show("name") ? <p id="ch-name-err" className={problem}>{errors.name}</p> : null}
        </div>

        <div>
          <label htmlFor="ch-contact" className={label}>Email or phone</label>
          <input
            id="ch-contact"
            className={field}
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            autoComplete="email"
            enterKeyHint="send"
            aria-invalid={show("contact") ? true : undefined}
            aria-describedby={show("contact") ? "ch-contact-err" : undefined}
          />
          {show("contact") ? <p id="ch-contact-err" className={problem}>{errors.contact}</p> : null}
        </div>
      </div>

      {failed ? (
        <p role="alert" className="mt-4 text-sm font-semibold text-red-700">
          Something went wrong. Please try again, or call {person.who} on{" "}
          <a href={locationPhones[loc].href} className="underline underline-offset-4">{locationPhones[loc].display}</a>.
        </p>
      ) : null}

      <button
        type="submit"
        disabled={sending}
        className={`mt-6 inline-flex min-h-14 w-full items-center justify-center rounded-[14px] bg-care-deep px-6 text-lg font-semibold text-white transition-colors duration-200 hover:bg-care-ink disabled:cursor-default disabled:opacity-60 ${focusRing}`}
      >
        {sending ? "Sending…" : "Send enquiry"}
      </button>
      <p className="mt-4 text-center text-xs leading-5 text-care-muted">
        We only use these details to reply to you. Please don&apos;t include residents&apos; names here.
      </p>
    </form>
  );
}
