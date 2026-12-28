import { matches, Listing } from "./model";
import {
  collections,
  sections,
  inSection,
  inCategory,
  period,
  remaining,
  soon,
  compareDate,
  compareExpiry,
} from "./discovery";
const percent = (o: Listing) =>
  o.savings.includes("1/3")
    ? 33.33
    : Number(o.savings.match(/(\d+)%/)?.[1] || 0);
export type Query = {
  get: (key: string) => string;
  view: string;
  sort: string;
  section: string;
  saved: string[];
  recent: string[];
  country: string;
};
export function filterDirectory(
  items: Listing[],
  { get, view, sort, section, saved, recent, country }: Query,
) {
  const collection = get("collection");
  const subset = items.filter((o) => {
    if (!inSection(o, section) || !inCategory(o, get("category"))) return false;
    if (
      get("section") &&
      !inSection(o, sections.find((s) => s.title === get("section"))?.id || "")
    )
      return false;
    if (
      (view === "saved" && !saved.includes(o.slug)) ||
      (view === "recent" && !recent.includes(o.slug)) ||
      (view === "country" && !o.countries.includes(country))
    )
      return false;
    if (
      (view === "expiring" && !soon(o)) ||
      (view === "discounts" && o.type !== "Discount")
    )
      return false;
    if (
      !get("status") &&
      !["saved", "recent"].includes(view) &&
      o.status !== "Available"
    )
      return false;
    if (
      section === "ai" &&
      !view &&
      o.access === "Paid" &&
      get("type") !== "Discount" &&
      get("access") !== "Paid" &&
      get("cost") !== "Discounted" &&
      collection !== "AI Discounts"
    )
      return false;
    if (!matches(o, get("q"))) return false;
    for (const k of [
      "method",
      "type",
      "status",
      "student",
      "payment",
      "application",
      "access",
    ] as const)
      if (get(k) && get(k) !== o[k]) return false;
    if (get("region") && !o.countries.includes(get("region"))) return false;
    if (
      (get("cost") === "Free" && o.access !== "Free") ||
      (get("cost") === "Discounted" && o.type !== "Discount")
    )
      return false;
    if (
      collection &&
      Object.hasOwn(collections, collection) &&
      !collections[collection](o)
    )
      return false;
    if (get("period") && period(o) !== get("period")) return false;
    const exp = get("expiry");
    if (exp === "No published deadline" && o.deadline) return false;
    if (
      (exp === "Within 7 days" && (!soon(o) || remaining(o) > 7)) ||
      (exp === "Within 31 days" && !soon(o))
    )
      return false;
    if (get("by") && (!o.deadline || o.deadline > get("by"))) return false;
    return true;
  });
  if (sort === "Alphabetical")
    subset.sort((a, b) => a.name.localeCompare(b.name));
  else if (["Most Valuable", "Highest savings"].includes(sort))
    subset.sort((a, b) => b.usd - a.usd || percent(b) - percent(a));
  else if (
    sort === "Recently Added" ||
    sort === "Newest" ||
    (!sort && view === "new")
  )
    subset.sort(compareDate);
  else if (sort === "Expiring Soon" || view === "expiring")
    subset.sort(compareExpiry);
  else if (view === "recent" || view === "saved") {
    const order = view === "recent" ? recent : saved;
    subset.sort((a, b) => order.indexOf(a.slug) - order.indexOf(b.slug));
  } else
    subset.sort(
      (a, b) =>
        Number(b.featured) - Number(a.featured) ||
        Number(a.type === "Discount") - Number(b.type === "Discount"),
    );
  return subset;
}
