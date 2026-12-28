"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  useRef,
  useContext,
  createContext,
  ReactNode,
  FormEvent,
} from "react";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  ArrowUpRight,
  Bookmark,
  ChevronDown,
  Sun,
  Moon,
  Plus,
  Share2,
  Check,
  Copy,
  X,
  Menu,
  CodeXml,
  BrainCircuit,
  Cloud,
  Palette,
  Globe,
  GraduationCap,
  Shield,
  BriefcaseBusiness,
  Rocket,
  Headphones,
  ShoppingBag,
  Plane,
  Users,
  PanelsTopLeft,
  ArrowRight,
  LockKeyhole,
} from "lucide-react";
import { sections } from "@/lib/discovery";
import { categories, Pass } from "@/lib/model";
export const icons = [
  BrainCircuit,
  CodeXml,
  Cloud,
  PanelsTopLeft,
  Palette,
  Globe,
  GraduationCap,
  Shield,
  BriefcaseBusiness,
  Rocket,
  Headphones,
  ShoppingBag,
  Plane,
  Users,
];
type Overlay = {
  type: "categories" | "menu" | "submit" | "share" | "report" | "unlock";
  title?: string;
  link?: string;
  pass?: Pass;
};
type Store = {
  saved: string[];
  recent: string[];
  ready: boolean;
  toggle: (id: string) => void;
  visit: (id: string) => void;
  open: (o: Overlay) => void;
  notify: (t: string) => void;
};
const Context = createContext<Store>(null!);
export const useSite = () => useContext(Context);
export function Mark() {
  return (
    <svg viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">
      <path d="M16.5 2a4 4 0 0 1 3 0l15 7q2 1 0 2l-15 7a4 4 0 0 1-3 0l-15-7q-2-1 0-2Z" />
      <path d="m1.5 17 4-2 11 5a4 4 0 0 0 3 0l11-5 4 2q2 1 0 2l-15 7a4 4 0 0 1-3 0l-15-7q-2-1 0-2Zm0 8 4-2 11 5a4 4 0 0 0 3 0l11-5 4 2q2 1 0 2l-15 7a4 4 0 0 1-3 0l-15-7q-2-1 0-2Z" />
    </svg>
  );
}
export function Brand() {
  return (
    <Link href="/" className="brand">
      <Mark />
      PerkStack
    </Link>
  );
}
function read(key: string): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}
export function Shell({ children }: { children: ReactNode }) {
  const path = usePathname(),
    [saved, setSaved] = useState<string[]>([]),
    [recent, setRecent] = useState<string[]>([]),
    [ready, setReady] = useState(false),
    [overlay, show] = useState<Overlay>(),
    [toast, notify] = useState(""),
    [dark, setDark] = useState(false);
  useEffect(() => {
    const sync = () => {
      setSaved(read("saved"));
      setRecent(read("recent"));
    };
    sync();
    setDark(document.documentElement.dataset.theme === "dark");
    setReady(true);
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  useEffect(() => {
    if (toast) {
      const t = setTimeout(() => notify(""), 2600);
      return () => clearTimeout(t);
    }
  }, [toast]);
  useEffect(() => {
    show(undefined);
  }, [path]);
  function persist(key: string, items: string[]) {
    try {
      localStorage.setItem(key, JSON.stringify(items));
    } catch {
      notify("Storage unavailable. Changes last until you leave.");
    }
  }
  function toggle(id: string) {
    const has = saved.includes(id),
      next = has ? saved.filter((x) => x !== id) : [id, ...saved];
    setSaved(next);
    notify(has ? "Removed from saved perks" : "Perk saved");
    persist("saved", next);
  }
  function visit(id: string) {
    const next = [id, ...read("recent").filter((x) => x !== id)].slice(0, 12);
    setRecent(next);
    persist("recent", next);
  }
  function theme() {
    const t = dark ? "light" : "dark";
    setDark(!dark);
    document.documentElement.dataset.theme = t;
    try {
      localStorage.theme = t;
    } catch {}
  }
  const close = () => show(undefined);
  const links = (
    <>
      <Link
        href="/explore"
        onClick={close}
        aria-current={path === "/explore" ? "page" : undefined}
      >
        Explore
      </Link>
      {sections.map((s) => (
        <Link
          href={"/" + s.path}
          key={s.id}
          aria-current={path === "/" + s.path ? "page" : undefined}
          onClick={close}
        >
          {s.short}
        </Link>
      ))}
      <button className="morelink" onClick={() => show({ type: "categories" })}>
        Categories <ChevronDown size={14} />
      </button>
      <Link
        className="morelink"
        href="/explore?view=new#directory"
        onClick={close}
      >
        Recently Added
      </Link>
      <Link href="/explore?view=saved#directory" onClick={close}>
        <Bookmark size={16} />
        Saved{saved.length > 0 && <small>{saved.length}</small>}
      </Link>
    </>
  );
  const submit = (
    <button className="submit" onClick={() => show({ type: "submit" })}>
      <Plus size={17} />
      Submit a Perk
    </button>
  );
  const share = (
    <button className="btn black share" onClick={() => show({ type: "share" })}>
      <Share2 size={16} />
      Share<span> Website</span>
    </button>
  );
  return (
    <MotionConfig reducedMotion="user">
      <Context.Provider
        value={{ saved, recent, ready, toggle, visit, open: show, notify }}
      >
        <a href="#main" className="sr-only focus:not-sr-only">
          Skip to content
        </a>
        <header>
          <div className="wrap header">
            <Brand />
            <nav>{links}</nav>
            <div className="actions">
              {submit}
              <button
                className="icon theme"
                aria-label={dark ? "Light mode" : "Dark mode"}
                onClick={theme}
              >
                {dark ? <Sun /> : <Moon />}
              </button>
              {share}
              <button
                aria-label="Menu"
                className="mobile icon"
                onClick={() => show({ type: "menu" })}
              >
                <Menu />
              </button>
            </div>
          </div>
        </header>
        <main id="main">{children}</main>
        <footer>
          <div className="wrap">
            <Brand />
            <div className="flex gap-5 flex-wrap">
              <Link href="/explore?view=new#directory">Recently added</Link>
              <Link href="/#categories">Categories</Link>
              <Link href="/explore?view=recent#directory">Recently viewed</Link>
              {submit}
              <Link href="/admin">Admin</Link>
            </div>
          </div>
        </footer>
        {overlay && (
          <Panel key={overlay.type} o={overlay} close={close}>
            <div className="mobilelinks">
              {links}
              {submit}
              {share}
            </div>
          </Panel>
        )}
        <AnimatePresence>
          {toast && (
            <motion.div
              key={toast}
              role="status"
              className="toast"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
            >
              <Check size={17} />
              {toast}
            </motion.div>
          )}
        </AnimatePresence>
      </Context.Provider>
    </MotionConfig>
  );
}
export function Save({ slug, name }: { slug: string; name: string }) {
  const { saved, toggle } = useSite(),
    on = saved.includes(slug);
  return (
    <motion.button
      whileTap={{ scale: 0.82 }}
      aria-pressed={on}
      aria-label={(on ? "Unsave " : "Save ") + name}
      title={on ? "Remove bookmark" : "Save perk"}
      className={"icon save " + (on ? "chosen" : "")}
      onClick={() => toggle(slug)}
    >
      <Bookmark fill={on ? "currentColor" : "none"} />
    </motion.button>
  );
}
function Panel({
  o,
  close,
  children,
}: {
  o: Overlay;
  close: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [done, setDone] = useState(false);
  const { type, pass } = o;
  useEffect(() => {
    const d = dialog.current!;
    d.showModal();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      d.close();
      document.body.style.overflow = old;
    };
  }, []);
  async function send(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);
    const payload = Object.fromEntries(new FormData(e.currentTarget));
    const report = type === "report";
    try {
      const res = await fetch("/api/" + (pass ? "pass" : "feedback"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          pass
            ? payload
            : {
                ...payload,
                kind: report ? "report" : "suggest",
                ...(report ? { name: o.title, url: o.link } : {}),
              },
        ),
      });
      if (!res.ok) throw Error((await res.json()).error);
      if (pass) {
        location.assign(o.link || "/");
        return;
      }
      setDone(true);
    } catch (err) {
      setError((err as Error).message || "Please try again later.");
    } finally {
      setBusy(false);
    }
  }
  const href = location.origin + (o.link || "/");
  return (
    <dialog
      ref={dialog}
      aria-labelledby="dialog-title"
      className={type === "categories" ? "wide" : ""}
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="panel">
        <div className="between">
          <h2 id="dialog-title">
            {
              {
                menu: "Menu",
                categories: "Browse categories",
                submit: "Submit a perk",
                share: o.title ? "Share " + o.title : "Share PerkStack",
                report: "Report " + o.title,
                unlock: "Unlock the directory",
              }[type]
            }
          </h2>
          <button className="icon" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        {type === "menu" && children}
        {type === "categories" && (
          <div className="categorylist">
            {categories.map((c, i) => {
              const Icon = icons[i] || PanelsTopLeft;
              return (
                <Link
                  key={c}
                  onClick={close}
                  href={
                    "/explore?category=" + encodeURIComponent(c) + "#directory"
                  }
                >
                  <Icon size={19} />
                  {c}
                </Link>
              );
            })}
          </div>
        )}
        {type === "share" && (
          <>
            <p>Send this {o.title ? "perk" : "directory"} to a friend.</p>
            <div className="flex gap-2">
              <input
                aria-label="Share link"
                value={href}
                readOnly
                onFocus={(e) => e.target.select()}
              />
              <button
                className="btn"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(href);
                    setDone(true);
                  } catch {
                    setError("Select and copy the link above.");
                  }
                }}
              >
                {done ? <Check /> : <Copy />}
                {done ? "Copied" : "Copy"}
              </button>
            </div>
            {typeof navigator.share === "function" && (
              <button
                className="textlink mt-4"
                onClick={() =>
                  navigator
                    .share({ title: o.title || "PerkStack", url: href })
                    .catch(() => {})
                }
              >
                More sharing options <ArrowUpRight size={16} />
              </button>
            )}
          </>
        )}
        {["report", "submit", "unlock"].includes(type) &&
          (done ? (
            <>
              <p>
                Thanks! Your {type === "report" ? "report" : "suggestion"} is in
                the review queue.
              </p>
              <button className="btn" onClick={close}>
                Done
              </button>
            </>
          ) : (
            <form className="form" onSubmit={send}>
              {pass ? (
                <>
                  <p>
                    Visit the creator on X, then paste a link to one of their
                    posts. Access lasts {pass.days} days in this browser.
                  </p>
                  <a
                    target="_blank"
                    rel="noopener noreferrer"
                    className="textlink"
                    href={"https://x.com/" + pass.creator}
                  >
                    Visit @{pass.creator} <ArrowUpRight size={16} />
                  </a>
                  <label>
                    Post URL
                    <input
                      required
                      name="url"
                      type="url"
                      placeholder={
                        "https://x.com/" + pass.creator + "/status/…"
                      }
                    />
                  </label>
                  <label className="check">
                    <input required type="checkbox" name="confirm" />I confirm I
                    followed @{pass.creator} on X.
                  </label>
                  <small>
                    We check the URL format and creator handle only. We cannot
                    verify your X account, the post or a follow.
                  </small>
                </>
              ) : (
                <>
                  {type === "submit" && (
                    <>
                      <p>
                        Know a benefit we missed? We check each suggestion
                        before publishing.
                      </p>
                      <label>
                        Product name
                        <input name="name" maxLength={100} required />
                      </label>
                      <label>
                        Official offer URL
                        <input
                          name="url"
                          type="url"
                          placeholder="https://"
                          required
                        />
                      </label>
                    </>
                  )}
                  <label>
                    {type === "report"
                      ? "What’s incorrect or expired?"
                      : "What does the offer include?"}
                    <textarea
                      name="message"
                      required
                      minLength={8}
                      maxLength={1500}
                      rows={4}
                    />
                  </label>
                  <small>Please leave out personal details.</small>
                </>
              )}
              <button className="btn" disabled={busy}>
                {pass ? <LockKeyhole size={16} /> : null}
                {busy
                  ? "Sending…"
                  : pass
                    ? "Unlock perks"
                    : type === "report"
                      ? "Send report"
                      : "Submit for review"}
                <ArrowRight size={16} />
              </button>
            </form>
          ))}
        {error && <p role="alert">{error}</p>}
      </div>
    </dialog>
  );
}
