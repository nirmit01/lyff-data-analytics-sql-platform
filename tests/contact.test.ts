import { describe, expect, it } from "vitest";
import { gmailHref, mailtoHref, TEAM_EMAIL } from "../src/lib/contact";

describe("contact links", () => {
  it("addresses the team and names the subject", () => {
    expect(mailtoHref("feedback", "")).toBe(`mailto:${TEAM_EMAIL}?subject=Feedback%20on%20LYFF`);
  });

  it("keeps a message with & ? # and new lines whole", () => {
    // Unescaped, "&" would end the body early and lose the rest of the message.
    const text = "Joins & unions?\nPage #2, 100% stuck";
    const url = new URL(mailtoHref("problem", text));
    expect(url.searchParams.get("body")).toBe(text);
    expect(new URL(gmailHref("problem", text)).searchParams.get("body")).toBe(text);
  });

  it("writes spaces as %20, because mail apps show a plus sign", () => {
    expect(mailtoHref("question", "two words")).not.toContain("+");
  });
});
