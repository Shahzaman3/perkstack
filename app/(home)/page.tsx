import { Landing } from "@/components/landing";
import { catalog } from "@/lib/server";
export const dynamic = "force-dynamic";
export const metadata = { alternates: { canonical: "/" } };
export default async function Page() {
  return <Landing {...await catalog()} />;
}
