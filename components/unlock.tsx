"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, LockKeyholeOpen, ArrowUpRight } from "lucide-react";
import type { Pass } from "@/lib/model";
export function Unlock({
  pass,
  onSuccess,
}: {
  pass: Pass;
  onSuccess?: () => void;
}) {
  const [state, set] = useState(""),
    router = useRouter();
  if (!pass.post)
    return (
      <p role="status">
        Unlocking is temporarily unavailable. You can still browse every
        benefit.
      </p>
    );
  if (state === "done")
    return (
      <div className="accessok" role="status">
        <CheckCircle2 />
        You're in! All benefits are now unlocked.
      </div>
    );
  return (
    <form
      className="unlockform"
      onSubmit={async (e) => {
        e.preventDefault();
        const url = new FormData(e.currentTarget).get("url");
        set("busy");
        try {
          const res = await fetch("/api/pass", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url }),
          });
          if (!res.ok) {
            set((await res.json()).error);
            return;
          }
          set("done");
          setTimeout(() => {
            router.refresh();
            onSuccess?.();
          }, 1450);
        } catch {
          set("Couldn’t unlock. Check your connection and retry.");
        }
      }}
    >
      <div>
        <a
          className="btn"
          href={pass.post}
          target="_blank"
          rel="noopener noreferrer"
        >
          Open X post <ArrowUpRight size={16} />
        </a>
        <input
          type="url"
          name="url"
          required
          maxLength={2048}
          aria-label="X post link"
          placeholder="Paste the X post link here"
          autoComplete="off"
        />
      </div>
      <label>
        <input type="checkbox" />I follow @{pass.creator} on X
      </label>
      <button className="btn" disabled={state === "busy"}>
        <LockKeyholeOpen size={17} />
        {state === "busy" ? "Unlocking…" : "Unlock All Benefits"}
      </button>
      {state && state !== "busy" && <small role="alert">{state}</small>}
    </form>
  );
}
