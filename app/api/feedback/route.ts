import { db, https, body, fail } from "@/lib/server";
import { z } from "zod";
const form = z.object({
  kind: z.enum(["report", "suggest"]),
  url: https,
  name: z.string().trim().min(1).max(100),
  message: z.string().trim().min(8).max(1500),
});
export async function POST(request: Request) {
  const data = await body(request, 6);
  if (
    data?.kind === "report" &&
    typeof data.url === "string" &&
    /^\/perks\/[a-z0-9-]+$/.test(data.url)
  ) {
    data.url =
      (process.env.SITE_URL ||
        "https://" +
          (process.env.VERCEL_PROJECT_PRODUCTION_URL ||
            "perkstack-nu.vercel.app")) + data.url;
  }
  const result = form.safeParse(data);
  if (!result.success)
    return fail(
      "Use an HTTPS link and at least eight characters of detail. If you just submitted, wait a minute.",
    );
  try {
    const { error } = await db().from("feedback").insert(result.data);
    if (error) throw error;
    return Response.json({ ok: true }, { status: 201 });
  } catch {
    return fail(
      "The review queue is unavailable. Please try again later.",
      503,
    );
  }
}
