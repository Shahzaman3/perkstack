import Home from "@/components/home";
import { catalog } from "@/lib/server";
import { sections } from "@/lib/discovery";
import { notFound } from "next/navigation";
type Props = { params: Promise<{ section: string }> };
export const dynamic = "force-dynamic";
export async function generateMetadata({ params }: Props) {
  const { section } = await params;
  const s = sections.find((x) => x.path === section);
  return {
    title: s?.title || "Explore all benefits",
    description:
      s?.copy || "Find student benefits, AI and entertainment offers.",
    alternates: { canonical: "/" + section },
  };
}
export default async function Page({ params }: Props) {
  const { section } = await params;
  const s = sections.find((x) => x.path === section);
  if (!s && section !== "explore") notFound();
  return <Home key={section} section={s?.id || ""} {...await catalog()} />;
}
