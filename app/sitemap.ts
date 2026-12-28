import { sections } from "@/lib/discovery";
import { offers } from "@/lib/server";
import { origin } from "@/lib/model";
export const dynamic = "force-dynamic";
export default async function sitemap() {
  return [
    { url: origin() },
    { url: origin() + "/explore" },
    ...sections.map((s) => ({ url: origin() + "/" + s.path })),
    ...(await offers()).map((o) => ({ url: origin() + "/perks/" + o.slug })),
  ];
}
