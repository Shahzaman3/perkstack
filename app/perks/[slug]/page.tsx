import { inCategory, inSection } from "@/lib/discovery";
import { notFound } from "next/navigation";
import { catalog, offers } from "@/lib/server";
import { Detail } from "@/components/detail";
import { origin } from "@/lib/model";
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const item = (await offers()).find((o) => o.slug === slug);
  if (!item) notFound();
  return {
    title: item.name + " • " + item.savings,
    description: item.description,
    alternates: { canonical: "/perks/" + slug },
    openGraph: {
      title: item.name + " • " + item.savings,
      description: item.description,
      url: "/perks/" + slug,
      images: ["/perks/" + slug + "/image"],
    },
  };
}
export default async function Page({ params }: Props) {
  const { slug } = await params,
    { items, pass } = await catalog();
  const o = items.find((x) => x.slug === slug);
  if (!o) notFound();
  const full = o.locked
    ? undefined
    : (await offers()).find((x) => x.slug === slug);
  const related = items
    .filter((x) => x.slug !== slug && x.status === "Available")
    .sort(
      (a, b) =>
        Number(inCategory(b, o.category)) - Number(inCategory(a, o.category)) ||
        Number(inSection(b, o.primary)) - Number(inSection(a, o.primary)) ||
        Number(b.type === o.type) - Number(a.type === o.type),
    )
    .slice(0, 3);
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            name: o.name,
            description: o.description,
            url: origin() + "/perks/" + o.slug,
          }).replace(/</g, "\\u003c"),
        }}
      />
      <Detail o={o} full={full} related={related} pass={pass} />
    </>
  );
}
