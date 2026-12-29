// Run with node --env-file=.env.local tests/analytics.mjs against a local production build.
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
const origin = "http://127.0.0.1:3202";
const call = (path, data, cookie = "") =>
  fetch(origin + "/api/" + path, {
    redirect: "error",
    headers: { origin, cookie, "content-type": "application/json" },
    ...(data ? { method: "POST", body: JSON.stringify(data) } : {}),
  });
assert.equal((await call("activity")).status, 401);
const auth = await call("manage", {
  action: "login",
  secret: process.env.ADMIN_SECRET,
});
assert.equal(auth.status, 200);
const cookie = auth.headers.get("set-cookie").split(";")[0];
async function read(days = 7) {
  const res = await call("activity?days=" + days, null, cookie);
  assert.equal(res.status, 200);
  assert.match(res.headers.get("cache-control"), /no-store/);
  return res.json();
}
const before = (await read()).total;
assert.equal((await call("activity?days=99", null, cookie)).status, 400);
const visitor = randomUUID(),
  other = randomUUID();
assert.equal(
  (await call("activity", { visitor, event: "unlock" })).status,
  400,
);
assert.equal(
  (await call("pass", { visitor, url: "https://x.com/invalid/status/123" }))
    .status,
  400,
);
for (const [id, event] of [
  [visitor, "view"],
  [visitor, "view"],
  [other, "view"],
  [visitor, "click"],
  [visitor, "click"],
]) {
  assert.equal((await call("activity", { visitor: id, event })).status, 204);
}
const unlocked = await call("pass", { visitor, url: process.env.X_POST_URL });
assert.equal(unlocked.status, 200);
assert.equal(
  (
    await call(
      "activity",
      null,
      unlocked.headers.get("set-cookie").split(";")[0],
    )
  ).status,
  401,
);
let report;
for (let i = 0; i < 10; i++) {
  report = await read();
  if (
    report.total.unlocks > before.unlocks &&
    report.total.views >= before.views + 3 &&
    report.total.clicks >= before.clicks + 2
  )
    break;
  await new Promise((resolve) => setTimeout(resolve, 400));
}
for (const [k, v] of Object.entries({
  views: 3,
  visitors: 2,
  clicks: 2,
  clickers: 1,
  unlocks: 1,
  unlocked: 1,
}))
  assert.equal(report.total[k] - before[k], v, k);
for (const days of [1, 30, 0])
  assert.deepEqual((await read(days)).daily[0], report.daily[0]);
await call("manage", { action: "logout" }, cookie);
console.log(
  "Pass: repeat views and clicks, unique browsers, verified unlock, admin authorization, date filters",
);
