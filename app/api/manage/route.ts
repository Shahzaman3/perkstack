import {
  db,
  adminKey,
  safeEqual,
  schema,
  body,
  fail,
  session,
  authorized,
  offers,
} from "@/lib/server";
export async function GET() {
  if (!(await authorized("admin"))) return fail("Sign in required", 401);
  try {
    const { data, error } = await db()
      .from("feedback")
      .select("*")
      .order("added", { ascending: false })
      .limit(200);
    if (error) throw error;
    return Response.json(
      { items: await offers(), queue: data },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return fail("Could not load the database.", 503);
  }
}
export async function POST(request: Request) {
  const allowed = await authorized("admin");
  const value = await body(request, allowed ? 90 : 8);
  if (!value)
    return fail(
      "Invalid request or rate limit reached. Try again in a minute.",
      429,
    );
  if (value.action === "login") {
    if (!safeEqual(String(value.secret || ""), adminKey()))
      return fail("Invalid credentials.", 401);
    await session("admin", 3600);
    return Response.json({ ok: true });
  }
  if (!allowed) return fail("Please sign in again.", 401);
  if (value.action === "logout") {
    await session("admin", 0);
    return Response.json({ ok: true });
  }
  try {
    const client = db();
    if (
      ["delete", "dismiss"].includes(value.action) &&
      typeof value.id === "string"
    ) {
      const queue = value.action === "dismiss";
      const { error } = await client
        .from(queue ? "feedback" : "offers")
        .delete()
        .eq(queue ? "id" : "slug", value.id)
        .select()
        .single();
      if (error) throw error;
    } else if (["create", "update"].includes(value.action)) {
      const known =
        value.action === "update"
          ? (await offers()).find((o) => o.slug === value.offer?.slug)
          : undefined;
      const parsed = schema.safeParse({ ...known, ...value.offer });
      if (!parsed.success) {
        const e = parsed.error.issues[0];
        return fail(e.path.join(".") + " " + e.message);
      }
      const slug = parsed.data.slug;
      const old = known || (await offers()).find((x) => x.slug === slug);
      if (value.action === "create" && old)
        return fail("That slug is already in use.", 409);
      if (value.action === "update" && !old)
        return fail("Offer no longer exists.", 404);
      const payload = {
        ...parsed.data,
        id: slug,
        added: old?.added || new Date().toISOString(),
      };
      const table = client.from("offers");
      const { error } = await (
        old
          ? table.update({ payload }).eq("slug", slug)
          : table.insert({ slug, payload })
      )
        .select("slug")
        .single();
      if (error) throw error;
    } else return fail("Unknown action");
    return Response.json({ ok: true });
  } catch {
    return fail("Could not apply that change. Refresh and try again.", 503);
  }
}
