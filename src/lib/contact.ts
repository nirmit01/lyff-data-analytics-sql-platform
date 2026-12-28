/** Where questions and feedback go. */
export const TEAM_EMAIL = "sanusatyam501@gmail.com";

export const CONTACT_KINDS = [
  { value: "question", label: "Question", subject: "Question about LYFF", ask: "What would you like to know?" },
  { value: "feedback", label: "Feedback", subject: "Feedback on LYFF", ask: "What should we keep, change or add?" },
  { value: "problem", label: "Problem", subject: "Problem with LYFF", ask: "What went wrong, and on which page?" },
] as const;

export type ContactKind = (typeof CONTACT_KINDS)[number]["value"];

const subjectFor = (kind: ContactKind) => CONTACT_KINDS.find((k) => k.value === kind)!.subject;

/**
 * Opens the visitor's own mail app with the message filled in.
 *
 * encodeURIComponent and not URLSearchParams: mail apps show the "+" that
 * URLSearchParams writes for a space.
 */
export function mailtoHref(kind: ContactKind, message: string): string {
  const body = message.trim();
  return (
    `mailto:${TEAM_EMAIL}?subject=${encodeURIComponent(subjectFor(kind))}` +
    (body ? `&body=${encodeURIComponent(body)}` : "")
  );
}

/** The same draft in Gmail, for computers with no mail app set up. */
export function gmailHref(kind: ContactKind, message: string): string {
  const body = message.trim();
  return (
    `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(TEAM_EMAIL)}` +
    `&su=${encodeURIComponent(subjectFor(kind))}` +
    (body ? `&body=${encodeURIComponent(body)}` : "")
  );
}
