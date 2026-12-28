import { session, config, body, fail } from "@/lib/server";
export async function POST(request: Request) {
  const value = await body(request),
    pass = config();
  if (!pass || value?.confirm !== "on")
    return fail("Confirm the action to continue.");
  try {
    const url = new URL(value.url);
    const [, handle, status, id, ...extra] = url.pathname.split("/");
    if (
      url.protocol !== "https:" ||
      url.username ||
      url.password ||
      url.port ||
      !["x.com", "www.x.com", "twitter.com", "www.twitter.com"].includes(
        url.hostname,
      ) ||
      handle.toLowerCase() !== pass.creator.toLowerCase() ||
      status !== "status" ||
      !/^\d{1,22}$/.test(id) ||
      extra.some(Boolean)
    )
      throw Error();
  } catch {
    return fail("Use a valid X post link from @" + pass.creator + ".");
  }
  await session("pass", pass.days * 86400);
  return Response.json({ ok: true });
}
