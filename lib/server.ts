import { canonicalPost } from "./post";
import { availability, ids, answer, accessTypes } from "./discovery";
import { createClient } from "@supabase/supabase-js";
import { cache } from "react";
import { cookies } from "next/headers";
import { createHmac, timingSafeEqual } from "node:crypto";
import { z } from "zod";
import {
  Offer,
  Listing,
  Pass,
  featured,
  types,
  statuses,
  categories,
} from "./model";
import { readFile } from "node:fs/promises";
export function db() {
  const { SUPABASE_URL, SUPABASE_KEY, PERKSTACK_DB_TOKEN } = process.env;
  if (!SUPABASE_URL || !SUPABASE_KEY || !PERKSTACK_DB_TOKEN)
    throw Error("Database configuration required");
  return createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { "x-perkstack-token": PERKSTACK_DB_TOKEN } },
  });
}
export const offers = cache(async (): Promise<Offer[]> => {
  if (!process.env.SUPABASE_URL && !process.env.VERCEL)
    return JSON.parse(
      await readFile(process.cwd() + "/lib/offers.json", "utf8"),
    );
  const all: Offer[] = [];
  for (let offset = 0; ; offset += 500) {
    const { data, error } = await db()
      .from("offers")
      .select("payload")
      .order("position")
      .range(offset, offset + 499);
    if (error) throw Error("Catalog unavailable");
    all.push(
      ...data.map(
        ({ payload }) =>
          ({
            primary: "student",
            additional: [],
            topics: [],
            featured: featured.includes(payload.slug),
            starts: "",
            deadline: "",
            deadlineAt: "",
            student: "Unspecified",
            payment: "Unspecified",
            application: "Unspecified",
            access:
              payload.type === "Discount"
                ? "Paid"
                : payload.type === "Cloud Credits"
                  ? "Credits"
                  : payload.type === "Free Trial"
                    ? "Trial"
                    : "Free",
            freeMonths: 0,
            renewal: "",
            proof: "",
            features: "",
            newOnly: false,
            ...payload,
          }) as Offer,
      ),
    );
    if (data.length < 500) return all;
  }
});
export const adminKey = () => process.env.ADMIN_SECRET || "";
export const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a),
    y = Buffer.from(b);
  return x.length >= 24 && x.length === y.length && timingSafeEqual(x, y);
};
const sign = (value: string) =>
  createHmac("sha256", adminKey()).update(value).digest("hex");
export async function authorized(name: "admin" | "pass") {
  const token = (await cookies()).get("ps_" + name)?.value || "";
  if (name === "pass" && !config().post) return false;
  const [end, mac] = token.split(".");
  return (
    adminKey().length >= 24 &&
    Number(end) > Date.now() &&
    !!mac &&
    safeEqual(
      mac,
      sign(
        name === "pass"
          ? "pass:v2:" + config().post + ":" + end
          : name + ":" + end,
      ),
    )
  );
}
export async function session(name: "admin" | "pass", seconds: number) {
  if (adminKey().length < 24) throw Error("Configure ADMIN_SECRET first");
  const end = String(Date.now() + seconds * 1000);
  (await cookies()).set(
    "ps_" + name,
    end +
      "." +
      sign(
        name === "pass"
          ? "pass:v2:" + config().post + ":" + end
          : name + ":" + end,
      ),
    {
      path: "/",
      secure:
        !!process.env.VERCEL || process.env.SITE_URL?.startsWith("https://"),
      httpOnly: true,
      sameSite: "lax",
      maxAge: seconds,
    },
  );
}
export function config(): Pass {
  const target = canonicalPost(process.env.X_POST_URL);
  const creator =
    process.env.X_CREATOR?.trim().replace(/^@/, "") ||
    (target && target.split("/")[3] !== "shazxcode"
      ? target.split("/")[3]
      : "ShazXcode");
  const post =
    target &&
    creator.toLowerCase() === target.split("/")[3] &&
    adminKey().length >= 24
      ? target
      : "";
  return {
    creator,
    post,
    days: Math.max(
      1,
      Math.min(365, Math.floor(Number(process.env.PASS_DAYS) || 30)),
    ),
  };
}
export const currentPass = cache(async () =>
  (await authorized("pass")) ? undefined : config(),
);
export const catalog = cache(async () => {
  const pass = await currentPass();
  const items: Listing[] = (await offers()).map(
    ({
      about,
      source,
      url,
      terms,
      duration,
      steps,
      id,
      proof,
      features,
      renewal,
      ...entry
    }) => ({
      ...entry,
      status: availability(entry),
      locked: !!pass,
    }),
  );
  return { items, pass };
});
export const https = z
  .string()
  .trim()
  .max(2048)
  .url()
  .refine((v) => {
    if (!URL.canParse(v)) return false;
    const u = new URL(v);
    return (
      v.startsWith("https://") &&
      !u.username &&
      !u.password &&
      u.hostname.includes(".")
    );
  }, "Use a public HTTPS address");
const date = z.union([z.literal(""), z.iso.date()]).default("");
const line = z.string().trim().min(1).max(350);
export const schema = z
  .object({
    slug: z.string().regex(/^[a-z0-9][a-z0-9-]{0,89}$/),
    brand: line.max(100),
    name: line.max(100),
    logo: z.union([
      https,
      z.string().regex(/^\/logos\/[a-zA-Z0-9-]+\.(svg|webp|png|jpg)$/),
    ]),
    type: z.enum(types),
    category: z.enum(categories),
    primary: z.enum(ids).default("student"),
    additional: z.array(z.enum(ids)).max(2).default([]),
    topics: z.array(z.enum(categories)).max(30).default([]),
    deadline: date,
    starts: date,
    deadlineAt: z.union([z.literal(""), z.iso.datetime()]).default(""),
    student: z.enum(answer).default("Unspecified"),
    payment: z.enum(answer).default("Unspecified"),
    application: z.enum(answer).default("Unspecified"),
    access: z.enum(accessTypes).default("Free"),
    featured: z.boolean().default(false),
    newOnly: z.boolean().default(false),
    freeDays: z.number().int().min(0).max(36500).default(0),
    freeMonths: z.number().min(0).max(1200).default(0),
    proof: z.string().trim().max(600).default(""),
    features: z.string().trim().max(600).default(""),
    renewal: z.string().trim().max(600).default(""),
    status: z.enum(statuses),
    about: line,
    description: line,
    eligibility: line,
    method: line,
    savings: line,
    usd: z.number().nonnegative().max(1e7),
    duration: line,
    steps: z.array(line).min(1).max(12),
    countries: z.array(line.max(85)).min(1).max(300),
    verified: z
      .union([z.literal(""), z.iso.date()])
      .refine(
        (d) => !d || d <= new Date().toISOString().slice(0, 10),
        "Choose a past or current date",
      ),
    url: https,
    source: https,
    terms: https,
  })
  .refine(
    (v) => !v.freeDays || !v.freeMonths,
    "Specify a free duration in either days or months",
  )
  .refine(
    (v) => !v.starts || !v.deadline || v.starts <= v.deadline,
    "Start must precede the deadline",
  )
  .refine(
    (v) => !v.deadlineAt || v.deadlineAt.slice(0, 10) === v.deadline,
    "Exact cutoff must match the UTC deadline",
  )
  .refine(
    (v) =>
      !v.additional.includes(v.primary) &&
      new Set(v.additional).size === v.additional.length,
    "Select each section only once",
  )
  .refine(
    (v) => v.type !== "Discount" || v.access === "Paid",
    "Set discounts to Paid",
  )
  .refine(
    (v) => v.type !== "Free Trial" || v.access === "Trial",
    "Set free trials to Trial",
  )
  .refine(
    (v) => v.status !== "Available" || !!v.verified,
    "Available offers require a verification date",
  );
export const fail = (error: string, status = 400) =>
  Response.json({ error }, { status });
const buckets = new Map<string, number[]>();
export async function body(request: Request, max = 20) {
  const origin = request.headers.get("origin");
  if (
    !origin ||
    !URL.canParse(origin) ||
    new URL(origin).host !== request.headers.get("host") ||
    !request.headers.get("content-type")?.startsWith("application/json")
  )
    return;
  const now = Date.now(),
    ip =
      request.headers.get("x-vercel-forwarded-for") ||
      request.headers.get("x-real-ip") ||
      "local";
  const key = ip + new URL(request.url).pathname;
  if (buckets.size > 5000) buckets.clear();
  const times = (buckets.get(key) || []).filter((t) => now - t < 60000);
  if (
    times.length >= max ||
    Number(request.headers.get("content-length")) > 40000
  )
    return;
  buckets.set(key, [...times, now]);
  const value = await request.text();
  if (value.length > 40000) return;
  try {
    return JSON.parse(value);
  } catch {
    return;
  }
}
