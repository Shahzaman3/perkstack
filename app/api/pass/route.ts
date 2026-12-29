import { record } from "@/lib/activity";
import { session, config, body, fail } from "@/lib/server";
import { canonicalPost } from "@/lib/post";
export async function POST(request: Request) {
  const value = await body(request),
    pass = config();
  if (!pass.post) return fail("Unlocking is temporarily unavailable.", 503);
  if (!value || canonicalPost(value.url) !== pass.post)
    return fail("Paste the link to the designated X post.");
  await session("pass", pass.days * 86400);
  record(request, value.visitor, "unlock");
  return Response.json(
    { ok: true },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
