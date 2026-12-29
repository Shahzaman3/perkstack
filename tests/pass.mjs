import assert from "node:assert/strict";
import data from "./fixtures.mjs";
const origin = "http://127.0.0.1:3202";
async function page(path, cookie = "") {
  const r = await fetch(origin + path, { headers: { cookie } });
  assert.equal(r.status, 200, path);
  return r.text();
}
const submit = (url, confirm) =>
  fetch(origin + "/api/pass", {
    method: "POST",
    headers: { origin, "Content-Type": "application/json" },
    body: JSON.stringify({ url, confirm }),
  });
const correct =
  process.env.X_POST_URL || "https://x.com/ShazXcode/status/123456789";
const postId = new URL(correct).pathname.split("/").pop();
for (const bad of [
  `https://twitter.com/other/status/${postId}`,
  correct + "0",
  correct + "/more",
  correct.replace("x.com", "x.com.example.org"),
  correct.replace("https", "http"),
  correct.replace("x.com", "user@x.com"),
  "",
])
  assert.equal((await submit(bad, "on")).status, 400, bad);
const res = await submit(
  `https://mobile.twitter.com/shazxcode/status/${postId}/?s=20`,
);
assert.equal(res.status, 200);
assert.equal((await submit(correct, false)).status, 200);
const set = res.headers.get("set-cookie");
assert.match(set, /HttpOnly/i);
assert.match(set, /SameSite=lax/i);
assert.match(set, /Max-Age=2592000/);
const cookie = set.split(";")[0];
const home = await page("/");
assert.ok(home.includes(`href="https://x.com/shazxcode/status/${postId}"`));
assert.ok(!home.includes("The unlock post is coming soon."));
assert.ok(home.includes('href="https://x.com/ShazXcode"'));
assert.ok(
  home.indexOf("Paste the X post link here") <
    home.indexOf('href="https://x.com/ShazXcode"'),
);
assert.ok(home.includes("Paste the X post link here"));
assert.ok((await page("/", cookie)).includes("Access Unlocked"));
for (const path of [
  "/",
  "/student-benefits",
  "/free-ai",
  "/free-entertainment",
  "/explore",
]) {
  const html = await page(path);
  for (const o of data)
    for (const field of [o.url, o.source, o.terms, o.steps[0]])
      assert(!html.includes(field), path + " " + o.slug);
}
for (const slug of ["github", "heroku", "chatgpt-pro", "apple-arcade"]) {
  const o = data.find((o) => o.slug === slug),
    path = "/perks/" + slug;
  for (const c of ["", cookie + "0"]) {
    const t = await page(path, c);
    assert(
      t.includes("Unlock to Claim") &&
        t.includes(o.name) &&
        !t.includes("How to claim this perk") &&
        !t.includes(o.url) &&
        !t.includes(o.steps[0]),
      slug,
    );
  }
  const t = await page(path, cookie);
  assert(
    t.includes("Claim Benefit") &&
      t.includes(o.url) &&
      t.includes("How to claim this perk"),
    slug,
  );
}
assert(!(await page("/perks/framer", cookie)).includes("Claim Benefit"));
assert.equal(
  (await fetch(origin + "/api/manage", { headers: { cookie } })).status,
  401,
);
console.log(
  "Exact post, unchecked follow, cookie, invalid signatures, protected previews, global access, unavailable offers and admin isolation passed",
);
