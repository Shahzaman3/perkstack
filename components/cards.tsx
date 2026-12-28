"use client";
import Link from "next/link";
import {
  ArrowUpRight,
  GraduationCap,
  Globe2,
  BadgeCheck,
  LockKeyhole,
  ChevronLeft,
  ChevronRight,
  Zap,
  ArrowRight,
} from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import { region, displayDate, Listing, Pass } from "@/lib/model";
import { badges, soon } from "@/lib/discovery";
import { Save, useSite } from "./shell";
export function Logo({ o }: { o: Listing }) {
  return (
    <span className={"logo logo-" + o.slug}>
      <img
        width={52}
        height={52}
        src={o.logo}
        alt=""
        loading="lazy"
        referrerPolicy="no-referrer"
      />
    </span>
  );
}
export function OfferLink({
  o,
  pass,
  children,
  className,
}: {
  o: Listing;
  pass?: Pass;
  children: React.ReactNode;
  className?: string;
}) {
  const { open } = useSite();
  const link = "/perks/" + o.slug;
  return (
    <Link
      href={link}
      prefetch={false}
      className={className}
      onClick={(e) => {
        if (o.locked && pass) {
          e.preventDefault();
          open({ type: "unlock", link, pass });
        }
      }}
    >
      {children}
    </Link>
  );
}
function Contours() {
  return (
    <svg
      className="contours"
      viewBox="0 0 260 220"
      fill="none"
      aria-hidden="true"
    >
      {Array.from({ length: 26 }, (_, i) => (
        <path
          key={i}
          d={`M ${24 + i * 5} -22 C ${240 + i * 4} 65 ${24 + i * 3} 140 ${302 + i * 2} ${175 + i * 4}`}
          stroke="currentColor"
          strokeWidth="1.25"
        />
      ))}
    </svg>
  );
}
export function Featured({ items, pass }: { items: Listing[]; pass?: Pass }) {
  const [start, set] = useState(0);
  if (!items.length) return null;
  const rotate = (n: number) => set((start + n + items.length) % items.length);
  return (
    <section className="feature wrap">
      <div className="between sectionhead">
        <h2>
          <Zap className="bolt" fill="currentColor" />
          Featured Benefits
        </h2>
        {items.length > 1 && (
          <div className="flex gap-2">
            <button
              className="icon round"
              aria-label="Previous featured perk"
              onClick={() => rotate(-1)}
            >
              <ChevronLeft />
            </button>
            <button
              className="icon round"
              aria-label="Next featured perk"
              onClick={() => rotate(1)}
            >
              <ChevronRight />
            </button>
          </div>
        )}
      </div>
      <div className="featgrid" aria-live="polite">
        {Array.from({ length: Math.min(3, items.length) }, (_, n) => {
          const o = items[(start + n) % items.length];
          return (
            <motion.article
              key={o.slug + start}
              className={"featured f-" + o.slug + " tone" + (n % 3)}
              initial={false}
              whileHover={{ y: -4 }}
            >
              <Contours />
              <div className="between">
                <Logo o={o} />
                <Save slug={o.slug} name={o.name} />
              </div>
              <h3>
                <OfferLink o={o} pass={pass}>
                  {o.name}
                </OfferLink>
                <BadgeCheck size={19} className="seal" fill="currentColor" />
              </h3>
              <p>{o.description}</p>
              <div className="featurefoot">
                <b data-access={o.access}>{o.type}</b>
                <span>
                  <GraduationCap size={16} />
                  {o.eligibility}
                </span>
                <ArrowUpRight size={18} />
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
export function Card({ o, pass }: { o: Listing; pass?: Pass }) {
  return (
    <article className="card">
      <div className="between">
        <Logo o={o} />
        <Save slug={o.slug} name={o.name} />
      </div>
      <div className="row">
        <span className="eyebrow">{o.category}</span>
        {o.status !== "Available" && (
          <strong className="warning">{o.status}</strong>
        )}
      </div>
      <h3>
        <OfferLink pass={pass} o={o}>
          {o.name}
          <span className="sr-only">
            {" "}
            • {o.locked ? "Unlock" : "View Benefit"}
          </span>
        </OfferLink>
      </h3>
      <p>{o.description}</p>
      <div className="tags">
        <b data-access={o.access}>{o.type}</b>
        <strong>{o.savings}</strong>
      </div>
      <div className="detailrows">
        {o.deadline && (
          <strong className={soon(o) ? "urgent" : ""}>
            {soon(o) ? "Expiring Soon · " : "Deadline · "}
            {displayDate(o.deadline)}
          </strong>
        )}
        {badges(o).filter(
          (x) => x !== "Expiring Soon" && o.status === "Available",
        ).length > 0 && (
          <small>
            {badges(o)
              .filter((x) => x !== "Expiring Soon")
              .slice(0, 2)
              .join(" · ")}
          </small>
        )}
        <span>
          <GraduationCap />
          {o.eligibility}
        </span>
        <span>
          <Globe2 />
          {region(o)}
        </span>
      </div>
      <div className="between cardfoot">
        <small>
          {o.verified
            ? (o.status === "Available" ? "Verified " : "Checked ") +
              displayDate(o.verified)
            : "Not yet verified"}
        </small>
        <span className="textlink">
          {o.locked ? (
            <>
              <LockKeyhole />
              Unlock
            </>
          ) : (
            <>
              View Benefit
              <ArrowRight />
            </>
          )}
        </span>
      </div>
    </article>
  );
}
