"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import {
  ArrowRight,
  Clock3,
  LayoutGrid,
  History,
  ArrowUpRight,
} from "lucide-react";
import { Listing, Pass, categories } from "@/lib/model";
import {
  sections,
  inSection,
  inCategory,
  soon,
  compareDate,
  compareExpiry,
} from "@/lib/discovery";
import { Hero } from "./hero";
import { Featured, Logo, Card } from "./cards";
import CollectionArt from "./collection-art";
import { icons, useSite } from "./shell";
export function curated(items: Listing[], ids: string[]) {
  return items
    .filter((o) => o.featured && o.status === "Available")
    .sort((a, b) => {
      const rank = (o: Listing) => {
        const i = ids.indexOf(o.slug);
        return i < 0 ? ids.length : i;
      };
      return rank(a) - rank(b);
    });
}
export function Landing({ items, pass }: { items: Listing[]; pass?: Pass }) {
  const router = useRouter(),
    { recent } = useSite();
  useEffect(() => {
    if (
      location.hash === "#directory" ||
      location.search.match(/[?&](view|category|q|region|sort)=/)
    )
      router.replace("/explore" + location.search + "#directory");
  }, [router]);
  const active = items.filter((o) => o.status === "Available");
  const sectionsBelow = [
    {
      name: "Recently Added",
      icon: History,
      link: "view=new",
      rows: [...active].sort(compareDate),
    },
    {
      name: "Expiring Soon",
      icon: Clock3,
      link: "view=expiring",
      rows: active.filter((o) => soon(o)).sort(compareExpiry),
    },
  ];
  return (
    <>
      <Hero
        items={items}
        pass={pass}
        search={(q) =>
          router.push(
            "/explore" +
              (q ? "?q=" + encodeURIComponent(q) : "") +
              "#directory",
          )
        }
      />
      <section className="wrap hubs" aria-label="Explore sections">
        {sections.map((s) => {
          const list = active.filter((o) => inSection(o, s.id));
          const picks = Array.from(
            new Set([
              ...s.logos.flatMap((slug) => list.filter((o) => o.slug === slug)),
              ...list,
            ]),
          ).slice(0, 4);
          return (
            <Link key={s.id} href={"/" + s.path} className={"hub hub-" + s.id}>
              <CollectionArt kind={s.id} />
              <div className="brandrow">
                {picks.map((o) => (
                  <span key={o.slug} title={o.name}>
                    <Logo o={o} />
                  </span>
                ))}
              </div>
              <h2>
                {s.id === "entertainment" ? (
                  <>
                    Free Entertainment <br />
                    Subscriptions
                  </>
                ) : s.id === "ai" ? (
                  <>
                    Free AI <br />
                    Subscriptions
                  </>
                ) : (
                  <>
                    Student <br />
                    Benefits
                  </>
                )}
              </h2>
              <p>{s.copy}</p>
              <div className="between">
                <span className="openhub">
                  Explore <ArrowRight size={17} />
                </span>
                <span>{list.length} offers</span>
              </div>
            </Link>
          );
        })}
      </section>
      <Featured
        items={curated(active, [
          "github",
          "chatgpt-pro",
          "spotify",
          "google-ai-plus",
          "figma",
          "apple-arcade",
        ])}
        pass={pass}
      />
      {sectionsBelow.map(({ name, link, rows, icon: Icon }) => (
        <section key={name} className="wrap shelf">
          <div className="between sectionhead">
            <h2>
              <Icon />
              {name}
            </h2>
            {!!rows.length && (
              <Link
                className="textlink"
                href={"/explore?" + link + "#directory"}
              >
                View all <ArrowRight />
              </Link>
            )}
          </div>
          {rows.length ? (
            <div className="gridcards">
              {rows.slice(0, 3).map((o) => (
                <Card key={o.slug} o={o} pass={pass} />
              ))}
            </div>
          ) : (
            <p>No deadlines in the next 31 days.</p>
          )}
        </section>
      ))}
      <section className="wrap shelf" id="categories">
        <div className="sectionhead">
          <h2>
            <LayoutGrid />
            Browse by Category
          </h2>
        </div>
        <div className="catgrid">
          {categories.map((name, i) => {
            const count = active.filter((o) => inCategory(o, name)).length;
            const Icon = icons[i] || LayoutGrid;
            return count ? (
              <Link
                key={name}
                href={
                  "/explore?category=" + encodeURIComponent(name) + "#directory"
                }
              >
                <Icon size={18} />
                {name}
                <small>{count}</small>
                <ArrowUpRight size={15} />
              </Link>
            ) : null;
          })}
        </div>
      </section>
      {recent.length > 0 && (
        <section className="wrap shelf">
          <div className="between sectionhead">
            <h2>Recently viewed</h2>
            <Link href="/explore?view=recent#directory">View all</Link>
          </div>
          <div className="gridcards">
            {recent.slice(0, 3).map((id) => {
              const item = items.find((o) => o.slug === id);
              return item ? <Card key={id} o={item} pass={pass} /> : null;
            })}
          </div>
        </section>
      )}
    </>
  );
}
