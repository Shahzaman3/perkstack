import { authorized, body, config, db, fail } from "@/lib/server";
import { live, record } from "@/lib/activity";
export async function POST(request: Request) {
  const input = await body(request, 100);
  if (
    !input ||
    !(input.event === "view" || (input.event === "click" && config().post))
  )
    return fail("Invalid activity.");
  record(request, input.visitor, input.event);
  return new Response(null, { status: 204 });
}
export async function GET(request: Request) {
  if (!(await authorized("admin"))) return fail("Sign in required", 401);
  const period = new URL(request.url).searchParams.get("days") || "7";
  if (!["0", "1", "7", "30"].includes(period)) return fail("Invalid period.");
  try {
    const { data, error } = await db().rpc("perk_report", {
      p_live: live,
      p_days: Number(period),
    });
    if (error || !data?.length) throw Error();
    return Response.json(
      { total: data[0], daily: data.slice(1) },
      { headers: { "Cache-Control": "private, no-store" } },
    );
  } catch {
    return fail("Analytics unavailable", 503);
  }
}
