import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";
import ts from "typescript";
import data from "../lib/offers.json" with { type: "json" };
import legacy from "../supabase/original.json" with { type: "json" };
const require = createRequire(import.meta.url);
const prev = require.extensions[".ts"];
require.extensions[".ts"] = (mod, file) =>
  mod._compile(
    ts.transpileModule(readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        esModuleInterop: true,
        target: ts.ScriptTarget.ES2022,
      },
    }).outputText,
    file,
  );
const { schema } = require("../lib/server.ts");
const { availability, soon, cutoff } = require("../lib/discovery.ts");
const { filterDirectory } = require("../lib/filter.ts");
if (prev) require.extensions[".ts"] = prev;
else delete require.extensions[".ts"];
const results = (filters = {}, options = {}) =>
  filterDirectory(data, {
    get: (k) => filters[k] || "",
    view: "",
    sort: "",
    section: "",
    saved: [],
    recent: [],
    country: "",
    ...options,
  });
test("The expanded catalog validates in the editor and preserves original routes", () => {
  for (const o of data) {
    const r = schema.safeParse(o);
    assert.ok(r.success, o.slug + ": " + JSON.stringify(r.error?.issues));
  }
  for (const o of legacy)
    assert.ok(
      data.some((item) => item.slug === o.slug && item.id === o.id),
      o.slug,
    );
  assert.equal(
    schema.safeParse({ ...data[0], additional: [data[0].primary] }).success,
    false,
  );
  assert.equal(schema.safeParse({ ...data[0], verified: "" }).success, false);
});
test("Cross-listed offers have one result, searchable in each section", () => {
  const plus = results({ q: "google ai plus", region: "India" }).filter(
    (x) => x.slug === "google-ai-plus",
  );
  assert.equal(plus.length, 1);
  for (const section of ["ai", "student"])
    assert.ok(
      results(
        { period: "12 months or more", payment: "Yes" },
        { section },
      ).includes(plus[0]),
    );
  assert.ok(!results({}, { section: "entertainment" }).includes(plus[0]));
  assert.ok(
    results({ status: "Unconfirmed" }).some((o) => o.slug === "framer"),
  );
  assert.ok(!results().some((o) => o.slug === "framer"));
});
test("Collections require affirmative provider data and preserve saved results", () => {
  for (const [collection, field] of [
    ["No Credit Card Required", "payment"],
    ["No Student ID Required", "student"],
  ]) {
    const list = results({ collection });
    assert.ok(list.length && list.every((o) => o[field] === "No"));
  }
  const discounts = results({}, { section: "ai", view: "discounts" });
  assert.ok(discounts.length && discounts.every((o) => o.access === "Paid"));
  assert.deepEqual(
    results({}, { view: "saved", saved: ["framer", "github"] }).map(
      (o) => o.slug,
    ),
    ["framer", "github"],
  );
  assert.ok(
    results({ collection: "India Exclusive" }).every(
      (o) => o.countries.join() === "India",
    ),
  );
});
test("Deadline and start transitions respect exact UTC times", () => {
  const offer = {
    starts: "2026-05-01",
    deadline: "2026-06-01",
    deadlineAt: "2026-06-01T12:00:00Z",
    status: "Available",
  };
  assert.equal(availability(offer, Date.parse("2026-04-30")), "Upcoming");
  assert.equal(availability(offer, cutoff(offer) - 1), "Available");
  assert.equal(availability(offer, cutoff(offer)), "Expired");
  assert.ok(soon(offer, cutoff(offer) - 2000));
  assert.equal(
    availability(
      { ...offer, deadlineAt: "" },
      Date.parse("2026-06-01T22:00:00Z"),
    ),
    "Available",
  );
});
test("Short trials have useful duration filters and paid AI plans have a separate tab", () => {
  assert.ok(
    results({ period: "Under 1 month" }).some((o) => o.slug === "crunchyroll"),
  );
  assert.ok(
    results({ period: "1–2 months" }).some((o) => o.slug === "audible-india"),
  );
  assert.ok(results({}, { section: "ai" }).every((o) => o.access !== "Paid"));
  assert.ok(
    results({ type: "Discount" }, { section: "ai" }).some(
      (o) => o.slug === "lovable",
    ),
  );
  assert.ok(
    results({ collection: "Free for 6 Months or More" }).some(
      (o) => o.slug === "prime-young-adults",
    ),
  );
});
