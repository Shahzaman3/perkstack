import choices from "./choices.json";
export const { categories, types } = choices;
export const statuses = ["Available", "Unconfirmed", "Expired"];
export type Offer = {
  id: string;
  slug: string;
  brand: string;
  name: string;
  logo: string;
  category: string;
  type: string;
  about: string;
  description: string;
  savings: string;
  usd: number;
  eligibility: string;
  method: string;
  countries: string[];
  duration: string;
  steps: string[];
  source: string;
  url: string;
  terms: string;
  verified: string;
  added: string;
  status: string;
  primary: string;
  additional: string[];
  topics: string[];
  featured: boolean;
  starts: string;
  deadline: string;
  deadlineAt: string;
  student: string;
  payment: string;
  application: string;
  access: string;
  freeMonths: number;
  freeDays?: number;
  renewal: string;
  proof: string;
  features: string;
  newOnly: boolean;
  locked?: boolean;
};
export type Listing = Omit<
  Offer,
  | "id"
  | "steps"
  | "terms"
  | "source"
  | "url"
  | "about"
  | "duration"
  | "proof"
  | "features"
  | "renewal"
>;
export type Suggestion = {
  id: string;
  kind: "report" | "suggest";
  name: string;
  url: string;
  message: string;
  added: string;
};
export type Pass = { creator: string; post: string; days: number };
export const featured = [
  "github",
  "figma",
  "spotify",
  "notion",
  "azure",
  "jetbrains",
];
export function region(o: Listing) {
  if (o.countries.length === 2) return o.countries.join(" · ");
  return o.countries.length > 1
    ? o.countries.length + " countries & regions"
    : o.countries[0];
}
export function displayDate(date: string) {
  return date
    ? new Date(date).toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        timeZone: "UTC",
      })
    : "Not verified";
}
export function matches(o: Listing, query: string) {
  const words = [
    o.name,
    o.brand,
    o.category,
    ...o.topics,
    ...o.countries,
    o.primary,
    ...o.additional,
    o.access,
    o.type,
    o.description,
    o.savings,
    o.eligibility,
    o.method,
  ]
    .join(" ")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
  return query
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim()
    .split(/\s+/)
    .every((t) => words.includes(t));
}
export const origin = () =>
  process.env.SITE_URL ||
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? "https://" + process.env.VERCEL_PROJECT_PRODUCTION_URL
    : "http://localhost:3000");
