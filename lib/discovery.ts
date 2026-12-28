import type { Listing } from "./model";
export const sections = [
  {
    id: "student",
    path: "student-benefits",
    title: "Student Benefits",
    short: "Student Benefits",
    copy: "Software licenses, cloud credits and discounts for your studies.",
    logos: ["github", "figma", "notion", "azure"],
    picks: ["github", "figma", "notion", "azure", "jetbrains"],
  },
  {
    id: "ai",
    path: "free-ai",
    title: "Free AI Subscriptions",
    short: "Free AI",
    copy: "Premium models, coding assistants and creative tools you can try for free.",
    logos: ["chatgpt-pro", "claude-ultra", "google-ai-plus", "lovable"],
    picks: [
      "chatgpt-pro",
      "claude-ultra",
      "google-ai-plus",
      "google-ai-pro",
      "github-copilot",
    ],
  },
  {
    id: "entertainment",
    path: "free-entertainment",
    title: "Free Entertainment Subscriptions",
    short: "Entertainment",
    copy: "Music, movies, games and audio with free trials and partner bundles.",
    logos: ["spotify", "youtube", "apple-music", "discord-nitro"],
    picks: [
      "spotify",
      "apple-arcade",
      "discord-nitro",
      "apple-tv",
      "apple-music-india",
    ],
  },
];
export const ids = sections.map((s) => s.id);
export const answer = ["Unspecified", "Yes", "No"];
export const accessTypes = [
  "Free",
  "Trial",
  "Paid",
  "Credits",
  "Sponsored",
  "Bundle",
  "Application",
];
export function inSection(o: Listing, id: string) {
  return !id || o.primary === id || o.additional.includes(id);
}
export function inCategory(o: Listing, name: string) {
  return !name || o.category === name || o.topics.includes(name);
}
export function cutoff(o: Pick<Listing, "deadlineAt" | "deadline">) {
  return o.deadlineAt
    ? Date.parse(o.deadlineAt)
    : o.deadline
      ? Date.parse(o.deadline + "T23:59:59.999Z")
      : Infinity;
}
export function availability(
  o: Pick<Listing, "deadlineAt" | "deadline" | "starts" | "status">,
  now = Date.now(),
) {
  if (cutoff(o) <= now) return "Expired";
  if (o.status === "Available" && o.starts && Date.parse(o.starts) > now)
    return "Upcoming";
  return o.status;
}
export const remaining = (o: Listing, now = Date.now()) =>
  Math.ceil((cutoff(o) - now) / 86400000);
export function soon(o: Listing, now = Date.now()) {
  return (
    o.status === "Available" && remaining(o, now) > 0 && remaining(o, now) <= 31
  );
}
export const collections: Record<string, (o: Listing) => boolean> = {
  "Completely Free": (o) => o.access === "Free" && o.payment !== "Yes",
  "No Credit Card Required": (o) => o.payment === "No",
  "No Student ID Required": (o) => o.student === "No",
  "India Exclusive": (o) =>
    o.countries.length === 1 && o.countries[0] === "India",
  "Open Source Rewards": (o) => o.type === "Open Source Reward",
  "Free for 6 Months or More": (o) =>
    (o.freeMonths >= 6 || (o.freeDays || 0) >= 184) &&
    ["Free", "Trial", "Application", "Bundle"].includes(o.access),
  "AI Discounts": (o) => inSection(o, "ai") && o.type === "Discount",
};
export const periods = [
  "Under 1 month",
  "1–2 months",
  "3–5 months",
  "6–11 months",
  "12 months or more",
  "Variable or unspecified",
];
export const period = (o: Listing) => {
  const months = o.freeMonths || (o.freeDays || 0) / 30;
  return periods[
    months >= 12
      ? 4
      : months >= 6
        ? 3
        : months >= 3
          ? 2
          : months >= 1
            ? 1
            : months > 0
              ? 0
              : 5
  ];
};
export function badges(o: Listing) {
  if (o.status !== "Available") return [o.status];
  return [
    soon(o) ? "Expiring Soon" : "",
    o.newOnly ? "New Users Only" : "",
    o.application === "Yes" ? "Application Required" : "",
    o.payment === "No" ? "No Card Required" : "",
    o.type === "Free for Students" && o.student === "Yes"
      ? "Student Exclusive"
      : "",
    o.access === "Free" && o.payment === "No" ? "100% Free" : "",
    o.deadline && !soon(o) ? "Limited Time" : "",
    collections["India Exclusive"](o) ? "India Exclusive" : "",
  ].filter(Boolean);
}
export const compareDate = (a: Listing, b: Listing) =>
  Date.parse(b.added) - Date.parse(a.added) || a.name.localeCompare(b.name);
export const compareExpiry = (a: Listing, b: Listing) =>
  cutoff(a) - cutoff(b) || a.name.localeCompare(b.name);
export const sectionName = (id: string) =>
  sections.find((s) => s.id === id)?.title || "All benefits";
