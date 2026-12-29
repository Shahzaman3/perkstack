import { createHmac } from "node:crypto";
import { after } from "next/server";
import { adminKey, db } from "./server";
export const live = process.env.VERCEL_ENV === "production";
export function record(
  request: Request,
  visitor: unknown,
  event: "view" | "click" | "unlock",
) {
  if (
    !process.env.SUPABASE_URL ||
    typeof visitor !== "string" ||
    !/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(visitor) ||
    /bot\b|crawler|spider|headless/i.test(
      request.headers.get("user-agent") || "",
    )
  )
    return;
  after(async () => {
    try {
      const key = createHmac("sha256", adminKey())
        .update("activity:" + visitor.toLowerCase())
        .digest("hex");
      const { error } = await db().rpc("perk_record", {
        p_live: live,
        p_visitor: key,
        p_event: event,
      });
      if (error) console.warn("Activity write failed", error.code);
    } catch {
      console.warn("Activity storage unavailable");
    }
  });
}
