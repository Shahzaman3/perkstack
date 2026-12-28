import assert from "node:assert/strict";
// Start a separate local server with PASS_ENABLED=true X_CREATOR=perkstack on port 3202.
const origin = "http://127.0.0.1:3202";
const detail = async (cookie = "") =>
  (await fetch(origin + "/perks/heroku", { headers: { cookie } })).text();
const post = (url, confirm = "on") =>
  fetch(origin + "/api/pass", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({ url, confirm }),
  });
const page = await detail();
assert(page.includes("Unlock perk") && !page.includes("pack#heroku"));
assert.equal(
  (await post("https://example.com/perkstack/status/1234")).status,
  400,
);
assert.equal((await post("https://x.com/other/status/1234")).status, 400);
assert.equal(
  (await post("https://x.com/perkstack/status/1234", "")).status,
  400,
);
const result = await post("https://x.com/perkstack/status/1234");
assert.equal(result.status, 200);
assert(
  (await detail(result.headers.get("set-cookie").split(";")[0])).includes(
    "pack#heroku",
  ),
);
console.log("Pass validation, consent and restricted detail response passed");
