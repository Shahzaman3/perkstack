"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  Share2,
  Flag,
  BadgeCheck,
  LockKeyhole,
} from "lucide-react";
import { Listing, Offer, displayDate, Pass } from "@/lib/model";
import { sections, sectionName, cutoff, availability } from "@/lib/discovery";
import { Card, Logo } from "./cards";
import { Save, useSite } from "./shell";
export function Detail({
  o,
  full,
  pass,
  related,
}: {
  o: Listing;
  full?: Offer;
  pass?: Pass;
  related: Listing[];
}) {
  const { visit, open } = useSite();
  useEffect(() => {
    visit(o.slug);
  }, [o.slug]);
  const [expired, expire] = useState("");
  useEffect(() => {
    if (!o.deadline || o.status !== "Available") return;
    let timer: ReturnType<typeof setTimeout>;
    const check = () => {
      clearTimeout(timer);
      if (availability(o) === "Expired") expire(o.slug);
      else
        timer = setTimeout(
          check,
          Math.min(2147483647, cutoff(o) - Date.now() + 1),
        );
    };
    check();
    document.addEventListener("visibilitychange", check);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", check);
    };
  }, [o]);
  const status = expired === o.slug ? "Expired" : o.status;
  const link = "/perks/" + o.slug;
  return (
    <div className="wrap detail">
      <Link className="row" href="/explore#directory">
        <ArrowLeft size={17} />
        Explore perks
      </Link>
      <div className="detailmain">
        <div>
          <div className="between">
            <Logo o={o} />
            <div className="row">
              <button
                aria-label="Share offer"
                className="icon"
                onClick={() => open({ type: "share", title: o.name, link })}
              >
                <Share2 />
              </button>
              <Save slug={o.slug} name={o.name} />
            </div>
          </div>
          <div className="breadcrumbs">
            {[o.primary, ...o.additional].map((id) => (
              <Link
                href={"/" + sections.find((s) => s.id === id)?.path}
                key={id}
              >
                {sectionName(id)}
              </Link>
            ))}
          </div>
          <span className="eyebrow">
            {[...new Set([o.category, ...o.topics])].join(" · ")}
          </span>
          <h1>{o.name}</h1>
          <p className="intro">{o.description}</p>
          {full && (
            <>
              {full.about !== full.features && <p>{full.about}</p>}
              <h2>What’s included</h2>
              <p>{full.features || full.description}</p>
              <h2>Before you claim</h2>
              <p>{full.proof || full.method}</p>
              <h2>How to claim this perk</h2>
              <ol>
                {full.steps.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ol>

              <div className="sources">
                <a href={full.source} target="_blank" rel="noreferrer">
                  Official source <ArrowUpRight />
                </a>
                <a href={full.terms} target="_blank" rel="noreferrer">
                  {full.method === "GitHub Education"
                    ? "Eligibility rules"
                    : "Offer terms & eligibility"}
                  <ArrowUpRight />
                </a>
              </div>
            </>
          )}
        </div>
        <aside>
          <div className="tags">
            <b data-access={o.access}>{o.type}</b>
          </div>
          <h2>{o.savings}</h2>
          {Object.entries({
            Eligibility: o.eligibility,
            Verification: o.method,
            Availability: status,
            ...(full ? { "Duration & limits": full.duration } : {}),
            ...(o.starts ? { "Available from": displayDate(o.starts) } : {}),
            "Claim deadline": o.deadlineAt
              ? displayDate(o.deadline) +
                " at " +
                o.deadlineAt.slice(11, 16) +
                " UTC"
              : o.deadline
                ? displayDate(o.deadline)
                : "No fixed date published",
            "Payment method":
              o.payment === "Yes"
                ? "Required"
                : o.payment === "No"
                  ? "Not required"
                  : "Not specified. Check before signing up.",
            ...(full
              ? {
                  Renewal:
                    full.renewal ||
                    "No renewal details confirmed. Check the provider’s terms before activating.",
                }
              : {}),
            Regions: o.countries.length === 1 ? o.countries[0] : "",
          }).map(([k, v]) => (
            <div key={k}>
              <small>{k}</small>
              {v || (
                <details>
                  <summary>{o.countries.length} countries & regions</summary>
                  <p>{o.countries.join(", ")}</p>
                </details>
              )}
            </div>
          ))}
          {o.countries.includes("Participating regions") && (
            <p>
              Provider and school restrictions apply. Confirm your location
              during signup.
            </p>
          )}
          {full && status === "Available" ? (
            <a target="_blank" rel="noreferrer" href={full.url} className="btn">
              Claim Benefit <ArrowUpRight />
            </a>
          ) : pass && !full && status === "Available" ? (
            <button
              className="btn"
              onClick={() => open({ type: "unlock", link, pass })}
            >
              <LockKeyhole /> Unlock to Claim
            </button>
          ) : (
            <p>
              This offer is {status.toLowerCase()}. Check the provider before
              continuing.
            </p>
          )}
          <small className="row">
            {o.verified ? (
              <>
                <BadgeCheck size={17} />
                {status === "Available" ? "Last verified" : "Last checked"}{" "}
                {displayDate(o.verified)}
              </>
            ) : (
              "Not verified"
            )}
          </small>
          <button
            className="row"
            onClick={() => open({ type: "report", title: o.name, link: link })}
          >
            <Flag size={15} />
            Report an issue
          </button>
        </aside>
      </div>
      {related.length > 0 && (
        <>
          <h2>Related benefits</h2>
          <div className="gridcards">
            {related.map((item) => (
              <Card o={item} key={item.slug} pass={pass} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
