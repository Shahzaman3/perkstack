"use client";
import { track, visitor } from "./activity";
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
        if (!pass.post) return;
        const url = new FormData(e.currentTarget).get("url");
        set("busy");
        try {
          const res = await fetch("/api/pass", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ url, visitor: visitor() }),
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
        {pass.post ? (
          <a
            className="btn"
            href={pass.post}
            onClick={() => track("click")}
            onAuxClick={(e) => {
              if (e.button === 1) track("click");
            }}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open X post <ArrowUpRight size={16} />
          </a>
        ) : (
          <button className="btn" type="button" disabled>
            Open X post
          </button>
        )}
        <input
          disabled={!pass.post}
          type="url"
          name="url"
          required
          maxLength={2048}
          aria-label="X post link"
          placeholder="Paste the X post link here"
          autoComplete="off"
        />
      </div>
      <a
        className="btn followProfile"
        href={"https://x.com/" + pass.creator}
        target="_blank"
        rel="noopener noreferrer"
      >
        Follow @{pass.creator} on X <ArrowUpRight size={16} />
      </a>
      <label>
        <input type="checkbox" />I follow @{pass.creator} on X
      </label>
      <button className="btn" disabled={!pass.post || state === "busy"}>
        <LockKeyholeOpen size={17} />
        {state === "busy" ? "Unlocking…" : "Unlock All Benefits"}
      </button>
      {!pass.post && (
        <small role="status">The unlock post is coming soon.</small>
      )}
      {state && state !== "busy" && <small role="alert">{state}</small>}
    </form>
  );
}
