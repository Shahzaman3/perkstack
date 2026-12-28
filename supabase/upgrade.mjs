// Apply once after expansion.sql. Preserve operator edits and never recreate removed legacy listings.
import { createClient } from "@supabase/supabase-js";
import data from "../lib/offers.json" with { type: "json" };
import { isDeepStrictEqual } from "node:util";
import before from "./original.json" with { type: "json" };
const { SUPABASE_URL, SUPABASE_KEY, PERKSTACK_DB_TOKEN } = process.env;
if (!PERKSTACK_DB_TOKEN) throw Error("Missing server token");
const db = createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: { headers: { "x-perkstack-token": PERKSTACK_DB_TOKEN } },
});
const { data: rows, error } = await db.from("offers").select("payload");
if (error || !rows?.length) throw Error("Cannot read the existing catalog");
const old = new Map(before.map((o) => [o.slug, o])),
  current = new Map(rows.map((x) => [x.payload.slug, x.payload]));
const batch = [];
for (const item of data) {
  const original = old.get(item.slug),
    live = current.get(item.slug);
  if (live?.primary) continue;
  if (original && !live) continue;
  if (live && !isDeepStrictEqual(original, live))
    throw Error("Review changed offer before migration: " + item.slug);
  batch.push({ slug: item.slug, payload: item });
}
if (batch.length) {
  const { data: changed, error } = await db
    .from("offers")
    .upsert(batch, { onConflict: "slug" })
    .select("slug");
  if (error) throw Error(error.message);
  console.log(changed.length, "records upgraded");
} else console.log("Already upgraded");
