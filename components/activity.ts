let fallback: string | undefined;
export function visitor() {
  try {
    const stored = localStorage.getItem("ps_visitor");
    if (stored) return stored;
    fallback ??= crypto.randomUUID();
    localStorage.setItem("ps_visitor", fallback);
  } catch {
    try {
      fallback ??= crypto.randomUUID();
    } catch {
      return;
    }
  }
  return fallback;
}
export function track(event: "view" | "click") {
  const id = visitor();
  if (!id) return;
  void fetch("/api/activity", {
    method: "POST",
    keepalive: true,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ visitor: id, event }),
  }).catch(() => {});
}
