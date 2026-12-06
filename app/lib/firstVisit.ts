/** /foot-care-services: what happens at a first visit, and what every visit includes (the hero card). Confirmed by Adam, Dec 2026. */

export const firstVisitSteps: { title: string; text: string }[] = [
  { title: "A chat first.", text: "What’s bothering you, and what would help." },
  { title: "A proper look.", text: "Skin, nails and circulation, plus a sensation check to give you peace of mind." },
  { title: "We agree what to do.", text: "Plainly, with no jargon, and nothing you don’t want." },
  { title: "Then we get on with it.", text: "Treatment in the same visit, in your chair, explaining as we go." },
  {
    title: "What happens next.",
    text: "If regular visits would help, we’ll suggest how often. If you’d benefit from a referral to a GP or podiatrist, we’ll handle that for you.",
  },
];

export const firstVisitPromise = "No pressure, ever. Nothing happens that you’re not happy with.";

/** Back of the hero card. */
export const everyVisitIncludes = [
  "Nails cut and filed",
  "Any hard skin smoothed",
  "A look at your skin and nails",
  "Advice for between visits",
];

/** Front of the hero card: printed labels, handwritten entries. */
export const appointmentLines: { label: string; value: string }[] = [
  { label: "Day", value: "A day that suits you" },
  { label: "Time", value: "No rush" },
  { label: "With", value: "A familiar face" },
];
