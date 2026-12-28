import { describe, expect, it } from "vitest";
import { addDays, dateKey, daysBetween, isZone, startOfDay } from "../src/lib/clock";

describe("the day belongs to the person, not the server", () => {
  it("rolls over at midnight in India, not at 5:30 in the morning", () => {
    const before = new Date("2026-12-28T18:29:59Z"); // 23:59:59 in Kolkata
    const after = new Date("2026-12-28T18:30:00Z"); // 00:00 in Kolkata
    expect(dateKey(before, "Asia/Kolkata")).toBe("2026-12-28");
    expect(dateKey(after, "Asia/Kolkata")).toBe("2026-12-29");
    expect(dateKey(after, "UTC")).toBe("2026-12-28");
  });

  it("finds the moment a day starts in any zone, including clock changes", () => {
    for (const zone of [
      "UTC", "Asia/Kolkata", "Asia/Kathmandu", "America/New_York", "Europe/London",
      "Pacific/Kiritimati", "Etc/GMT+12", "Australia/Adelaide",
    ]) {
      for (const key of ["2026-01-01", "2026-03-08", "2026-03-29", "2026-10-25", "2026-11-01", "2026-12-31"]) {
        const start = startOfDay(key, zone);
        expect(dateKey(start, zone), `${zone} ${key}`).toBe(key);
        expect(dateKey(new Date(start.getTime() - 1), zone), `${zone} ${key}`).toBe(addDays(key, -1));
      }
    }
    expect(startOfDay("2026-12-29", "Asia/Kolkata").toISOString()).toBe("2026-12-28T18:30:00.000Z");
  });

  it("adds and counts days across months and years", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-03-01", -1)).toBe("2028-02-29");
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
  });

  it("ignores a zone that is not real", () => {
    expect(isZone("Asia/Kolkata")).toBe(true);
    expect(isZone("Mars/Olympus")).toBe(false);
    expect(isZone("")).toBe(false);
  });
});
