import { createClient } from "@supabase/supabase-js";
import data from "../lib/offers.json" with { type: "json" };
const { SUPABASE_URL, SUPABASE_KEY, PERKSTACK_DB_TOKEN } = process.env;
if (!PERKSTACK_DB_TOKEN) throw Error("Missing server token");
const client = createClient(SUPABASE_URL, SUPABASE_KEY, {
  global: { headers: { "x-perkstack-token": PERKSTACK_DB_TOKEN } },
});
const { data: rows, error } = await client
  .from("offers")
  .upsert(
    data.map((payload) => ({ slug: payload.slug, payload })),
    { onConflict: "slug", ignoreDuplicates: true },
  )
  .select("slug");
if (error) throw Error(error.message);
console.log("Inserted", rows.length, "offers");
