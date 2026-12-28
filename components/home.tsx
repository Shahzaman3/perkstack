"use client";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, useRef } from "react";
import {
  SlidersHorizontal,
  Search,
  X,
  ArrowUpDown,
  Bookmark,
  ChevronDown,
  Globe2,
  SearchX,
  ArrowRight,
} from "lucide-react";
import { motion } from "motion/react";
import {
  Listing,
  Pass,
  matches,
  featured,
  categories,
  statuses,
  types,
} from "@/lib/model";
import { Illustration } from "./hero";
import { curated } from "./landing";
import {
  sections,
  sectionName,
  answer,
  accessTypes,
  inSection,
  inCategory,
  collections,
  periods,
} from "@/lib/discovery";
import { filterDirectory } from "@/lib/filter";
import CollectionArt from "./collection-art";
import Link from "next/link";
import { usePathname } from "next/navigation";

import { Featured, Card } from "./cards";
import { useSite } from "./shell";
const views: Record<string, string> = {
  expiring: "Expiring Soon",
  discounts: "AI Discounts",
  saved: "Saved perks",
  new: "Recently added",
  recent: "Recently viewed",
  country: "For your country",
};
export default function Home({
  section,
  items,
  pass,
}: {
  section: string;
  items: Listing[];
  pass?: Pass;
}) {
  const current = sections.find((s) => s.id === section);
  const pathname = usePathname();
  const scoped = items.filter((o) => inSection(o, section));
  const scopeCategories = categories.filter(
    (name) => !section || scoped.some((o) => inCategory(o, name)),
  );
  const { saved, recent, ready } = useSite(),
    params = useSearchParams(),
    [filters, expand] = useState(false),
    [take, limit] = useState(12),
    [country, choose] = useState("");
  const ref = useRef<HTMLElement>(null);
  const get = (k: string) => params.get(k) || "",
    view = get("view"),
    q = get("q"),
    sort = get("sort");
  const go = (
    values: Record<string, string>,
    reset = false,
    scroll = false,
  ) => {
    const p = new URLSearchParams(reset ? "" : window.location.search);
    Object.entries(values).forEach(([k, v]) => (v ? p.set(k, v) : p.delete(k)));
    const href = pathname + (p.size ? "?" + p.toString() : "") + "#directory";
    if (scroll) window.history.pushState(null, "", href);
    else window.history.replaceState(null, "", href);
    limit(12);
    if (scroll)
      ref.current?.scrollIntoView({
        behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
          ? "auto"
          : "smooth",
      });
  };
  useEffect(() => {
    try {
      choose(localStorage.country || "");
    } catch {}
  }, []);
  useEffect(() => {
    limit(12);
    if (
      location.hash === "#directory" &&
      ref.current &&
      ref.current.getBoundingClientRect().top > innerHeight
    )
      ref.current.scrollIntoView();
  }, [params]);
  const regions = Array.from(new Set(scoped.flatMap((x) => x.countries)))
    .filter((x) => x !== "Participating regions")
    .sort();
  const methods = Array.from(new Set(scoped.map((x) => x.method))).sort();
  const fields: Record<string, [string, string[]]> = {
    category: ["Category", scopeCategories],
    section: ["Main section", sections.map((s) => s.title)],
    collection: ["Collection", Object.keys(collections)],
    region: ["Country or region", ["Participating regions", ...regions]],
    type: ["Offer type", types],
    method: ["Verification", methods],
    status: ["Availability", [...statuses, "Upcoming"]],
    access: ["Access", accessTypes],
    student: ["Student verification", answer],
    application: ["Application required", answer],
    payment: ["Payment method", answer],
    period: ["Free duration", periods],
    expiry: [
      "Expiration",
      ["Within 7 days", "Within 31 days", "No published deadline"],
    ],
    by: ["Claim by", []],
    cost: ["Price", ["Free", "Discounted"]],
  };
  const active = Object.keys(fields).filter((k) => get(k));
  const results = filterDirectory(items, {
    get,
    view,
    sort,
    section,
    saved,
    recent,
    country,
  });
  function setCountry(c: string) {
    choose(c);
    try {
      localStorage.country = c;
    } catch {}
    go({ view: c ? "country" : "" }, true);
  }
  const picks = curated(
    scoped.filter((o) => section !== "ai" || o.access !== "Paid"),
    current?.picks || ["github", "chatgpt-pro", "spotify"],
  );
  const paid = scoped.filter(
    (o) => o.status === "Available" && o.access === "Paid",
  ).length;
  const activeCount = scoped.filter((o) => o.status === "Available").length;
  return (
    <>
      <div className={"wrap discoverIntro hub-" + (section || "student")}>
        <div>
          <div className="crumb">
            <Link href="/">Home</Link> / {activeCount} active offers
          </div>
          <h1>{sectionName(section)}</h1>
          <p>
            {current?.copy ||
              "Search student programs, AI subscriptions, entertainment trials and partner offers."}
          </p>
          <div className="row">
            <a className="btn" href="#directory">
              Explore {section === "ai" ? activeCount - paid : activeCount}{" "}
              offers <ArrowRight size={17} />
            </a>
            {section === "ai" && (
              <button
                className="textlink"
                onClick={() => go({ view: "discounts" }, true, true)}
              >
                AI Discounts ({paid}) <ArrowRight />
              </button>
            )}
          </div>
        </div>
        {section === "student" ? (
          <Illustration
            items={items}
            pass={pass}
            explore={() => go({}, true, true)}
          />
        ) : section ? (
          <CollectionArt kind={section} />
        ) : null}
      </div>
      {current && <Featured items={picks} pass={pass} />}
      <section ref={ref} id="directory" className="wrap directory">
        <div className="tabs">
          {Object.entries({
            "": section === "ai" ? "Free access" : "All benefits",
            ...(section === "ai" ? { discounts: "AI Discounts" } : {}),
            expiring: "Expiring Soon",
            new: "Recently added",
            saved: "Saved perks",
            recent: "Recently viewed",
            country: "For your country",
          }).map(([id, name]) => (
            <button
              key={id}
              aria-pressed={view === id}
              onClick={() => go({ view: id }, true)}
            >
              {id === "saved" && <Bookmark size={15} />}
              {id === "country" && <Globe2 size={16} />}
              {name}
            </button>
          ))}
        </div>
        <div className="between sectionhead">
          <h2>
            {Object.hasOwn(views, view)
              ? views[view]
              : section === "ai" &&
                  !get("cost") &&
                  !get("type") &&
                  !get("access") &&
                  !get("collection")
                ? "Free access"
                : "All benefits"}{" "}
            <small aria-live="polite">{results.length}</small>
          </h2>
          <label className="sort">
            <ArrowUpDown size={16} />
            <select
              aria-label="Sort perks"
              value={sort}
              onChange={(e) => go({ sort: e.target.value })}
            >
              <option value="">
                {view === "new" ? "Date added" : "Recommended"}
              </option>
              {[
                "Recently Added",
                "Most Valuable",
                "Expiring Soon",
                "Alphabetical",
              ].map((s) => (
                <option key={s}>{s}</option>
              ))}
            </select>
          </label>
        </div>
        {view === "country" && (
          <div className="recommend">
            <label>
              Choose your country
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
              >
                <option value="">Select country</option>
                {regions.map((r) => (
                  <option key={r}>{r}</option>
                ))}
              </select>
            </label>
            <p>
              Only offers explicitly listed for this country appear here. Check
              participating regions for other programs that may accept your
              school.
            </p>
            <button
              className="textlink"
              onClick={() => go({ region: "Participating regions" }, true)}
            >
              See participating regions <ArrowRight size={16} />
            </button>
          </div>
        )}
        <div className="toolbar">
          <label className="searchinput">
            <Search size={19} />
            <input
              type="search"
              placeholder="Search the directory"
              aria-label="Search the directory"
              value={q}
              onChange={(e) => go({ q: e.target.value })}
            />
          </label>
          <label className="selector">
            <select
              aria-label="Category"
              value={get("category")}
              onChange={(e) => go({ category: e.target.value })}
            >
              <option value="">All categories</option>
              {scopeCategories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <ChevronDown size={16} />
          </label>
          <button
            className="btn outline"
            onClick={() => expand(!filters)}
            aria-expanded={filters}
          >
            <SlidersHorizontal size={17} />
            Filters {active.length > 0 && active.length}
          </button>
        </div>
        <div className="quickfilters" aria-label="Collections">
          {Object.keys(collections)
            .filter(
              (c) =>
                c !== "AI Discounts" && scoped.some((o) => collections[c](o)),
            )
            .map((c) => (
              <button
                key={c}
                aria-pressed={get("collection") === c}
                onClick={() =>
                  go({ collection: get("collection") === c ? "" : c })
                }
              >
                {c}
              </button>
            ))}
        </div>
        {filters && (
          <motion.div
            className="filters"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            {Object.entries(fields)
              .slice(1)
              .filter(([id]) => !section || id !== "section")
              .map(([id, [label, options]]) =>
                id === "by" ? (
                  <label key={id}>
                    Claim by
                    <input
                      type="date"
                      value={get(id)}
                      onChange={(e) => go({ by: e.target.value })}
                    />
                  </label>
                ) : (
                  <label key={id}>
                    {label}
                    <select
                      value={get(id)}
                      onChange={(e) => go({ [id]: e.target.value })}
                    >
                      <option value="">
                        {id === "status" && !["recent", "saved"].includes(view)
                          ? "Available by default"
                          : "All"}
                      </option>
                      {options.map((c) => (
                        <option key={c}>{c}</option>
                      ))}
                    </select>
                  </label>
                ),
              )}
          </motion.div>
        )}
        {(q || !!active.length) && (
          <div className="chips">
            {[...(q ? ["q"] : []), ...active].map((k) => (
              <button key={k} onClick={() => go({ [k]: "" })}>
                {k === "q" ? get(k) : fields[k][0] + " · " + get(k)}
                <X size={14} />
              </button>
            ))}
            <button onClick={() => go({ view }, true)}>Clear filters</button>
          </div>
        )}
        {sort === "Most Valuable" && (
          <p className="note">
            Published US dollar values first, then percentage discounts.
            Unpriced benefits follow.
          </p>
        )}
        {(get("period") ||
          get("collection") === "Free for 6 Months or More") && (
          <p className="note">
            Duration refers to access or credit validity. Check plan and payment
            requirements before claiming.
          </p>
        )}
        {get("region") && (
          <p className="note">
            Country filters show only explicit listings. Some other providers
            check availability during verification.
          </p>
        )}
        {!ready && view ? (
          <div className="skeleton" />
        ) : results.length ? (
          <>
            <motion.div
              key={params.toString()}
              className="gridcards"
              initial={{ opacity: 0.72 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.14 }}
            >
              {results.slice(0, take).map((o) => (
                <Card key={o.slug} o={o} pass={pass} />
              ))}
            </motion.div>
            {results.length > take && (
              <button
                className="btn outline load"
                onClick={() => limit(take + 12)}
              >
                Show more perks <ChevronDown size={16} />
              </button>
            )}
          </>
        ) : (
          <div className="empty">
            <SearchX />
            <h3>
              {q || active.length
                ? "No matching perks"
                : view === "saved"
                  ? "No saved perks yet"
                  : view === "recent"
                    ? "No recently viewed perks"
                    : view === "country"
                      ? "Select a country to see offers"
                      : "No perks available"}
            </h3>
            <p>
              {q || active.length
                ? "Try a shorter search or remove some filters."
                : view === "saved"
                  ? "Use the bookmark on a perk to save it on this device."
                  : "Explore the directory to discover more benefits."}
            </p>
            <button className="btn" onClick={() => go({}, true)}>
              Browse all perks
            </button>
          </div>
        )}
      </section>
    </>
  );
}
