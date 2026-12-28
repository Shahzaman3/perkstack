"use client";
import { useRef, useState, useEffect } from "react";
import {
  ArrowRight,
  Search,
  Layers3,
  LayoutGrid,
  ArrowUpRight,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import { Unlock } from "./unlock";
import { Mark } from "./shell";
import { OfferLink, Logo } from "./cards";
import { Listing, Pass, matches } from "@/lib/model";
export function Illustration({
  items,
  pass,
  explore,
}: {
  items: Listing[];
  pass?: Pass;
  explore: () => void;
}) {
  const [hover, set] = useState<Listing>();
  return (
    <div className="art" onMouseLeave={() => set(undefined)}>
      <div className="dotfield" />
      <svg
        viewBox="0 0 550 440"
        className="orbit"
        fill="none"
        aria-hidden="true"
      >
        <ellipse
          cx="276"
          cy="225"
          rx="260"
          ry="144"
          transform="rotate(-24 276 225)"
          stroke="currentColor"
          strokeWidth="1.55"
          strokeDasharray="5 7"
        />
        <ellipse
          cx="276"
          cy="224"
          rx="255"
          ry="150"
          transform="rotate(24 276 224)"
          stroke="currentColor"
          opacity=".75"
          strokeWidth="1.4"
          strokeDasharray="5 7"
        />
        {[
          [64, 179, 12],
          [402, 42, 10],
          [463, 345, 14],
          [163, 376, 7],
          [321, 74, 6],
        ].map(([x, y, r]) => (
          <path
            key={x}
            transform={`translate(${x},${y}) scale(${r / 10})`}
            d="M0 -11Q1 -1 10 0Q1 1 0 11Q-1 1 -10 0Q-1 -1 0 -11"
            fill="var(--blue)"
          />
        ))}
      </svg>
      <div className="pass-stack">
        <div className="pass-card back" />
        <div className="pass-card middle" />
        <button
          aria-label="Explore student perks"
          className="pass-card front"
          onClick={explore}
        >
          <svg
            viewBox="0 0 330 210"
            preserveAspectRatio="none"
            className="waves"
            fill="none"
            aria-hidden="true"
          >
            {Array.from({ length: 44 }, (_, i) => (
              <path
                key={i}
                d={`M -10 ${62 + 2 * i} C 82 ${210 - i * 2.6} 139 ${56 + i * 5.5} 219 ${101 - i * 1.4} S 316 ${138 - i * 3.4} 365 ${42 - i * 3.9}`}
                stroke="#fff"
                strokeWidth=".62"
                opacity={0.19 + i * 0.003}
              />
            ))}
          </svg>
          <div className="pass-logo">
            <Mark />
            PerkStack
            <svg
              viewBox="0 0 30 34"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
            >
              {[0, 6, 12, 18].map((x, i) => (
                <path
                  key={x}
                  d={`M${x + 3} ${12 - i * 3.3} q ${4 + i * 2} ${5 + i * 3.3} 0 ${10 + i * 6.6}`}
                />
              ))}
            </svg>
          </div>
          <div className="pass-text">
            <div>STUDENT PASS</div>
            <div className="barcode" />
          </div>
        </button>
      </div>
      {["figma", "github", "notion", "spotify", "jetbrains", "azure"].map(
        (slug, i) => {
          const o = items.find(
            (x) => x.slug === slug && x.status === "Available",
          );
          if (!o) return null;
          return (
            <div
              key={slug}
              className={"tile t" + i}
              onMouseEnter={() => set(o)}
              onMouseLeave={() => set(undefined)}
              onFocus={() => set(o)}
              onBlur={() => set(undefined)}
            >
              <OfferLink o={o} pass={pass}>
                <span className="sr-only">
                  {o.name} • {o.savings}
                </span>
                <Logo o={o} />
              </OfferLink>
            </div>
          );
        },
      )}
      {hover && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className="hint"
        >
          {hover.name} · {hover.savings}
        </motion.div>
      )}
    </div>
  );
}
export function Hero({
  items,
  pass,
  search,
}: {
  items: Listing[];
  pass?: Pass;
  search: (query: string) => void;
}) {
  const [q, set] = useState(""),
    [active, select] = useState(-1),
    [show, toggle] = useState(false);
  const input = useRef<HTMLInputElement>(null),
    list = useRef<HTMLDivElement>(null);
  const available = items.filter((o) => o.status === "Available");
  const suggestions = available.filter((o) => matches(o, q)).slice(0, 5);
  const go = () => {
    select(-1);
    toggle(false);
    input.current?.blur();
    search(q);
  };
  useEffect(() => {
    function focus(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        !/INPUT|TEXTAREA|SELECT/.test((e.target as HTMLElement).tagName) &&
        !document.querySelector("dialog[open]")
      ) {
        e.preventDefault();
        input.current?.focus();
      }
    }
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);
  return (
    <section className="hero marketplace">
      <div className="wrap mast">
        <div className="dotfield" />
        <div className="floaters">
          {[
            "figma",
            "github",
            "claude-ultra",
            "spotify",
            "chatgpt-pro",
            "youtube",
          ].map((id, i) => {
            const o = available.find((o) => o.slug === id);
            return o ? (
              <div key={id} className={"tile float" + i}>
                <OfferLink o={o} pass={pass}>
                  <span className="sr-only">{o.name}</span>
                  <Logo o={o} />
                </OfferLink>
              </div>
            ) : null;
          })}
          <svg
            viewBox="0 0 1200 300"
            preserveAspectRatio="none"
            fill="none"
            aria-hidden
          >
            <path
              d="M-24 201 Q45 -28 262 61 M-11 86Q22 245 242 252 M955 55 Q1167 -12 1224 212 M962 247 Q1198 232 1200 58"
              stroke="currentColor"
              strokeDasharray="4 7"
              opacity=".38"
            />
            {[
              [135, 95],
              [238, 184],
              [1058, 226],
              [1089, 46],
            ].map(([x, y]) => (
              <path
                key={x}
                transform={"translate(" + x + " " + y + ")"}
                d="M0 -10Q1 -1 10 0Q1 1 0 10Q-1 1 -10 0Q-1 -1 0 -10"
                fill="currentColor"
              />
            ))}
          </svg>
        </div>
        <div className="copy">
          {pass ? (
            <>
              <h1>
                Unlock Every Benefit <span>for Free</span>
              </h1>
              <p>
                Get full access to premium subscriptions, exclusive student
                benefits, and hundreds of hidden perks.
              </p>
              <Unlock pass={pass} />
            </>
          ) : (
            <>
              <div className="accessok">✓ Access Unlocked</div>
              <h1>
                You’re probably paying for
                <br className="desktopbreak" /> things you can get{" "}
                <span>
                  for free.
                  <svg
                    viewBox="0 0 210 16"
                    preserveAspectRatio="none"
                    aria-hidden
                  >
                    <path
                      d="M2 13Q73 -6 206 9Q212 12 202 12Q98 4 5 16Q0 17 2 13"
                      fill="currentColor"
                    />
                  </svg>
                </span>
              </h1>
              <p>
                Discover premium subscriptions, exclusive student benefits, and
                incredible offers you’re already eligible for.
              </p>
            </>
          )}
          <div
            className="searchbox"
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget)) toggle(false);
            }}
          >
            <form
              className="heroform"
              role="search"
              onSubmit={(e) => {
                e.preventDefault();
                if (show && active >= 0)
                  list.current?.querySelectorAll("a")[active]?.click();
                else go();
              }}
            >
              <Search size={22} />
              <input
                role="combobox"
                aria-expanded={show}
                aria-controls="suggest"
                aria-autocomplete="list"
                aria-activedescendant={
                  show && active >= 0 ? "opt" + active : undefined
                }
                aria-label="Search perks"
                autoComplete="off"
                ref={input}
                placeholder="Search benefits, tools, subscriptions…"
                value={q}
                onFocus={() => {
                  select(-1);
                  toggle(true);
                }}
                onChange={(e) => {
                  set(e.target.value);
                  select(-1);
                  toggle(true);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Escape") toggle(false);
                  if (
                    e.key.startsWith("Arrow") &&
                    ["ArrowUp", "ArrowDown"].includes(e.key) &&
                    suggestions.length
                  ) {
                    e.preventDefault();
                    toggle(true);
                    select(
                      active === -1 && e.key === "ArrowUp"
                        ? suggestions.length - 1
                        : (active +
                            (e.key === "ArrowUp" ? -1 : 1) +
                            suggestions.length) %
                            suggestions.length,
                    );
                  }
                }}
              />
              {q && (
                <button
                  type="button"
                  aria-label="Clear search"
                  onClick={() => {
                    set("");
                    select(-1);
                    input.current?.focus();
                  }}
                >
                  <X size={16} />
                </button>
              )}
              <button className="btn explore" type="submit">
                Explore all
                <ArrowRight size={18} />
              </button>
            </form>
            {show && (
              <motion.div
                ref={list}
                id="suggest"
                role="listbox"
                className="suggest"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <small>{q ? "Matching perks" : "Popular perks"}</small>
                {suggestions.map((o, i) => (
                  <div
                    key={o.slug}
                    role="option"
                    id={"opt" + i}
                    aria-selected={active === i}
                    onClick={() => toggle(false)}
                  >
                    <OfferLink o={o} pass={pass}>
                      <Logo o={o} />
                      {o.name}
                      <small>{o.savings}</small>
                      <ArrowUpRight size={16} />
                    </OfferLink>
                  </div>
                ))}
                {!suggestions.length && (
                  <p>No match. Try a category or another brand.</p>
                )}
              </motion.div>
            )}
          </div>
          <div className="stats">
            <span>
              <Layers3 />
              <b>{available.length}</b> active offers
            </span>
            <i />
            <span>
              <LayoutGrid />
              <b>
                {
                  new Set(available.flatMap((o) => [o.category, ...o.topics]))
                    .size
                }
              </b>{" "}
              categories
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
