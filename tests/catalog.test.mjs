import { test } from "node:test";
import assert from "node:assert/strict";
import data from "../lib/offers.json" with { type: "json" };
import choices from "../lib/choices.json" with { type: "json" };
import { existsSync } from "node:fs";
test("Directory covers all requested categories with unique routes", () => {
  assert.ok(data.length >= 100);
  assert.deepEqual(
    new Set(data.flatMap((o) => [o.category, ...o.topics])),
    new Set(choices.categories),
  );
  assert.equal(new Set(data.map((o) => o.slug)).size, data.length);
});
test("Verified entries have complete source, logo and redemption details", () => {
  for (const o of data) {
    assert.equal(o.slug, o.id);
    assert.ok(o.steps.length >= 2 && o.countries.length);
    assert.ok(
      o.method && o.duration && o.eligibility && o.about && o.description,
    );
    assert.ok(choices.types.includes(o.type));
    assert.ok(existsSync("public" + o.logo), o.name);
    for (const url of [o.url, o.terms, o.source])
      assert.equal(new URL(url).protocol, "https:");
    if (o.status === "Available") assert.match(o.verified, /^\d{4}-\d\d-\d\d$/);
  }
});
