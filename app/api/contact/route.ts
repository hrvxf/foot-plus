import { Resend } from "resend";

import { emailDisplay, locationPhones, SITE_URL } from "../../lib/site";
import { validateServicePostcode, type EnquiryLocation } from "../../lib/postcodes";
import { allow, clientIp } from "../../lib/rateLimit";

export const runtime = "nodejs";


const locationRecipients: Record<EnquiryLocation, string> = {
  Bristol: "bristol@foot-plus.co.uk",
  Southampton: "southampton@foot-plus.co.uk",
};

const escapeHtml = (input: string) =>
  input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");

const patientFormUrls: Partial<Record<EnquiryLocation, string>> = {
  Bristol: `${SITE_URL}/forms?location=bristol`,
};

async function sendPatientConfirmation(
  resend: Resend,
  {
    from,
    to,
    name,
    location,
    kind,
  }: { from: string; to: string; name: string; location: EnquiryLocation; kind?: "careHome" | "referral" }
) {
  // Letters, hyphens and apostrophes only, so the greeting can't carry a link.
  const firstName = (name.split(" ")[0] || "").replace(/[^\p{L}'’-]/gu, "").slice(0, 40) || "there";
  const safeFirstName = escapeHtml(firstName);
  // Care home enquiries and referrals get no individual patient form: the person concerned is onboarded later, after a conversation.
  const formUrl = kind ? undefined : patientFormUrls[location];
  const font = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif";

  const formBlockHtml = formUrl
    ? `
      <p style="margin:0 0 20px;font-size:17px;line-height:1.6;background:#eef3ef;border-radius:12px;padding:14px 16px;">
        <strong>Already filled in your patient form on our website?</strong> You're all set. We have it, so there's no need to do it again.
      </p>
      <p style="margin:0 0 8px;font-size:18px;font-weight:700;color:#18372d;">Haven't done it yet?</p>
      <p style="margin:0 0 20px;font-size:17px;line-height:1.6;">
        New patients only. It takes about 5 minutes.
      </p>
      <p style="margin:0 0 24px;">
        <a href="${formUrl}" style="display:inline-block;background:#18372d;color:#ffffff;text-decoration:none;font-weight:700;font-size:17px;padding:14px 26px;border-radius:999px;">Complete your patient form</a>
      </p>
      <p style="margin:0 0 20px;font-size:15px;line-height:1.6;color:#555555;">
        Or copy this link:<br/>
        <a href="${formUrl}" style="color:#18372d;">${formUrl}</a>
      </p>
      <p style="margin:0 0 20px;font-size:17px;line-height:1.6;">
        No need to enquire again. A relative or carer can help.
      </p>`
    : kind === "careHome"
      ? `
      <p style="margin:0 0 20px;font-size:17px;line-height:1.6;">
        Once visits are agreed, we'll send a short patient document for each resident.
      </p>`
      : kind === "referral"
      ? `
      <p style="margin:0 0 20px;font-size:17px;line-height:1.6;">
        We'll talk it through with you before we contact the person you've told us about.
      </p>`
      : `
      <p style="margin:0 0 20px;font-size:17px;line-height:1.6;">
        No need to enquire again.
      </p>`;

  const html = `
    <div style="background:#f6f5f0;padding:28px 16px;font-family:${font};color:#2b2b2b;">
      <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:18px;padding:28px 24px;">
        <p style="margin:0 0 16px;font-size:22px;font-weight:700;color:#18372d;">Thank you, ${safeFirstName}</p>
        <p style="margin:0 0 20px;font-size:17px;line-height:1.6;">
          We've received your enquiry and will be in touch within 24–48 hours.
        </p>
        ${formBlockHtml}
        <p style="margin:0;font-size:15px;line-height:1.6;color:#555555;">
          Questions? Call ${locationPhones[location === "Southampton" ? "southampton" : "bristol"].display} or reply to this email.
        </p>
      </div>
    </div>
  `;

  const text = [
    `Thank you, ${firstName}`,
    "",
    "We've received your enquiry and will be in touch within 24-48 hours.",
    "",
    ...(formUrl
      ? [
          "Already filled in your patient form on our website? You're all set. We have it, so there's no need to do it again.",
          "",
          "Haven't done it yet? New patients only, about 5 minutes:",
          formUrl,
          "",
          "No need to enquire again. A relative or carer can help.",
        ]
      : kind === "careHome"
        ? ["Once visits are agreed, we'll send a short patient document for each resident."]
        : kind === "referral"
          ? ["We'll talk it through with you before we contact the person you've told us about."]
          : ["No need to enquire again."]),
    "",
    `Questions? Call ${locationPhones[location === "Southampton" ? "southampton" : "bristol"].display} or reply to this email.`,
  ].join("\n");

  await resend.emails.send({
    from: from.replace("Foot+ Contact", `Foot+ ${location}`),
    to,
    replyTo: locationRecipients[location],
    subject: "We've received your Foot+ enquiry",
    html,
    text,
  });
}

const isEnquiryLocation = (value: unknown): value is EnquiryLocation =>
  value === "Bristol" || value === "Southampton";

const json = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

const LIMITS = { name: 120, email: 254, message: 5000 };
const EMAIL_PATTERN = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;
/** Real people take longer than this to fill in the form; scripts usually don't. */
const MIN_FILL_MS = 2500;

export async function POST(req: Request) {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    if (!apiKey) {
      return new Response(
        JSON.stringify({ ok: false, error: "Server misconfigured: missing RESEND_API_KEY" }),
        { status: 500, headers: { "Content-Type": "application/json" } }
      );
    }

    // 5 enquiries per visitor per hour.
    if (!allow(`ip:${clientIp(req)}`, 5, 60 * 60 * 1000)) {
      return json({ error: "Too many enquiries. Please call or try again later." }, 429);
    }

    const resend = new Resend(apiKey);
    const { name, email, phone, message, location, postcode, promoCode, referral, careHome, bristolReferral, website, startedAt } = await req.json();
    // Care home enquiries are taken for both locations. They may give a phone number instead of an email.
    const isCareHome = careHome === true;
    const phoneNumber = isCareHome && typeof phone === "string" ? phone.trim().slice(0, 40) : "";
    const isBristolReferral = bristolReferral === true && location === "Bristol";
    const promo = String(promoCode ?? "").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 30);

    // Bots: the hidden "website" field is filled, or the form was sent too fast.
    // Answer as if it worked, so the script learns nothing.
    const elapsed = Date.now() - Number(startedAt);
    if (website || !Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) {
      return json({ ok: true }, 200);
    }

    if (
      typeof name !== "string" ||
      typeof email !== "string" ||
      typeof message !== "string" ||
      name.length > LIMITS.name ||
      email.length > LIMITS.email ||
      message.length > LIMITS.message ||
      (email.trim() === "" ? !(isCareHome && phoneNumber !== "") : !EMAIL_PATTERN.test(email.trim()))
    ) {
      return json({ error: "Missing or invalid fields" }, 400);
    }

    if (!name.trim() || (!email.trim() && !phoneNumber) || !message || !postcode || !isEnquiryLocation(location)) {
      return new Response(JSON.stringify({ error: "Missing or invalid fields" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const postcodeValidation = validateServicePostcode(String(postcode), location);
    if (!postcodeValidation.valid) {
      return new Response(JSON.stringify({ error: postcodeValidation.message }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const replyTo = String(email).trim();
    const safeName = escapeHtml(String(name));
    const safeEmail = escapeHtml(replyTo);
    const safePhone = escapeHtml(phoneNumber);
    const safeMessage = escapeHtml(String(message)).replace(/\n/g, "<br/>");
    const safeLocation = escapeHtml(location);

    const to = locationRecipients[location];
    const from = `Foot+ Contact <${emailDisplay}>`;
    const enquiryType = isCareHome ? "care home enquiry" : isBristolReferral || referral === true ? "referral" : "appointment enquiry";
    const subject = `New Foot+ ${location} ${enquiryType}: ${String(name).replace(/[\r\n]+/g, " ").trim()}${promo ? ` [Promo: ${promo}]` : ""}`;

    const html = `
      <div style="background:#0f1a16;padding:28px 16px;">
        <div style="max-width:640px;margin:0 auto;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.14);border-radius:18px;overflow:hidden;">
          <div style="padding:18px 20px;border-bottom:1px solid rgba(255,255,255,0.12);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#ffffff;">
            <div style="font-size:13px;letter-spacing:0.22em;text-transform:uppercase;opacity:0.75;">Foot+ ${safeLocation} Enquiry</div>
            <div style="margin-top:6px;font-size:18px;font-weight:700;line-height:1.25;">${isCareHome ? "New care home enquiry" : isBristolReferral ? "New referral" : "New contact form submission"}</div>
          </div>

          <div style="padding:18px 20px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#ffffff;">
            <div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:14px;">
              <div style="flex:1;min-width:240px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:12px 14px;">
                <div style="font-size:12px;opacity:0.75;margin-bottom:4px;">Location</div>
                <div style="font-size:15px;font-weight:600;">${safeLocation}</div>
              </div>
              <div style="flex:1;min-width:240px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:12px 14px;">
                <div style="font-size:12px;opacity:0.75;margin-bottom:4px;">Name</div>
                <div style="font-size:15px;font-weight:600;">${safeName}</div>
              </div>
              <div style="flex:1;min-width:240px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:12px 14px;">
                <div style="font-size:12px;opacity:0.75;margin-bottom:4px;">Email</div>
                <div style="font-size:15px;font-weight:600;">
                  ${replyTo ? `<a href="mailto:${safeEmail}" style="color:#ffffff;text-decoration:underline;">${safeEmail}</a>` : "Not given"}
                </div>
                ${safePhone ? `<div style="font-size:12px;opacity:0.75;margin:10px 0 4px;">Phone</div><div style="font-size:15px;font-weight:600;">${safePhone}</div>` : ""}
              </div>
            </div>

            ${
              promo
                ? `<div style="background:#6C917B;border-radius:14px;padding:12px 14px;margin-bottom:14px;">
              <div style="font-size:12px;opacity:0.85;margin-bottom:4px;">Promo code</div>
              <div style="font-size:18px;font-weight:700;letter-spacing:0.06em;">${promo}</div>
            </div>`
                : ""
            }

            <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.12);border-radius:14px;padding:14px;">
              <div style="font-size:12px;opacity:0.75;margin-bottom:6px;">Message</div>
              <div style="font-size:15px;line-height:1.55;">${safeMessage}</div>
            </div>

            <div style="margin-top:16px;font-size:12px;opacity:0.7;">
              ${replyTo ? "Reply directly to this email to respond (Reply-To is set to the customer)." : "No email address given: ring the number above."}
            </div>
          </div>

          <div style="padding:14px 20px;border-top:1px solid rgba(255,255,255,0.12);font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Arial,sans-serif;color:#ffffff;opacity:0.7;font-size:12px;">
            Sent via foot-plus.co.uk contact form.
          </div>
        </div>
      </div>
    `;

    const { error } = await resend.emails.send({
      from,
      to,
      ...(replyTo ? { replyTo } : {}),
      subject,
      html,
      text: `Location: ${location}\n${promo ? `Promo code: ${promo}\n` : ""}Postcode: ${postcodeValidation.postcode}\nName: ${name}\nEmail: ${email || "Not given"}\n${phoneNumber ? `Phone: ${phoneNumber}\n` : ""}\nMessage:\n${message}\n`,
    });

    if (error) {
      return new Response(JSON.stringify({ error: "Failed to send" }), {
        status: 502,
        headers: { "Content-Type": "application/json" },
      });
    }

    // Confirmation to the patient, with the patient-form link where one exists.
    // At most one per address per day, so the form can't be used to flood someone's inbox.
    // Best effort: a failure here must not fail the enquiry, which has already been sent.
    if (replyTo && allow(`to:${replyTo.toLowerCase()}`, 1, 24 * 60 * 60 * 1000)) try {
      await sendPatientConfirmation(resend, {
        from,
        to: replyTo,
        name: String(name).trim(),
        location,
        kind: isCareHome ? "careHome" : isBristolReferral ? "referral" : undefined,
      });
    } catch {
      // ignore
    }

    return new Response(JSON.stringify({ ok: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ error: "Failed to send" }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
