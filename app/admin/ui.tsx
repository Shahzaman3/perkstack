"use client";
import Analytics from "./analytics";
import { useEffect, useState, FormEvent } from "react";
import {
  categories,
  types,
  statuses,
  Offer,
  Suggestion,
  matches,
  displayDate,
} from "@/lib/model";
import {
  sections,
  ids,
  answer,
  accessTypes,
  availability,
  soon,
  inSection,
} from "@/lib/discovery";
import { useSite } from "@/components/shell";
const fields = {
  slug: "URL slug",
  name: "Product",
  brand: "Provider",
  logo: "Logo path or HTTPS URL",
  primary: "Primary section",
  category: "Primary category",
  access: "Access model",
  features: "Included features",
  proof: "Documents and accounts",
  renewal: "Renewal and cancellation",
  freeMonths: "Free months or credit validity (0 if variable)",
  freeDays: "Free days (use instead of months for short trials)",
  student: "Student verification required",
  payment: "Payment method required",
  application: "Application required",
  starts: "Offer start date",
  deadline: "Claim deadline",
  deadlineAt: "Exact cutoff if published (UTC, YYYY-MM-DDTHH:mm:ssZ)",
  type: "Offer type",
  about: "Provider overview",
  description: "Exact benefit",
  savings: "Savings label",
  usd: "Published USD value (0 if unknown)",
  eligibility: "Eligibility",
  method: "Verification method",
  countries: "Regions, separated by |",
  duration: "Duration and limitations",
  steps: "Redemption instructions, one step per line",
  url: "Official claim link",
  source: "Source link",
  terms: "Terms link",
  status: "Availability",
  verified: "Verification date",
};
type Key = keyof typeof fields;
const choices: Partial<Record<Key, string[]>> = {
  primary: ids,
  student: answer,
  payment: answer,
  application: answer,
  access: accessTypes,
  category: categories,
  type: types,
  status: statuses,
};
export default function Admin() {
  const [items, set] = useState<Offer[]>(),
    [queue, load] = useState<Suggestion[]>([]),
    [error, fail] = useState(""),
    [query, search] = useState(""),
    [draft, edit] = useState<Partial<Offer>>(),
    [busy, wait] = useState(false);
  const [section, setSection] = useState("");
  const [primary, setPrimary] = useState("student");
  const { notify } = useSite();
  async function refresh() {
    const res = await fetch("/api/manage", { cache: "no-store" });
    if (res.status === 401) {
      set(undefined);
      return;
    }
    const { items, queue, error } = await res.json();
    if (!res.ok) throw Error(error);
    set(items);
    load(queue);
  }
  useEffect(() => {
    refresh().catch((e) => fail(e.message));
  }, []);
  async function act(action: string, params: Record<string, unknown> = {}) {
    fail("");
    wait(true);
    try {
      const res = await fetch("/api/manage", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action, ...params }),
      });
      if (res.status === 401) set(undefined);
      if (!res.ok) throw Error((await res.json()).error);
      if (action === "logout") {
        set(undefined);
        load([]);
        edit(undefined);
        return;
      }
      edit(undefined);
      await refresh();
      notify(action === "login" ? "Signed in" : "Changes saved");
    } catch (e) {
      fail((e as Error).message);
    } finally {
      wait(false);
    }
  }
  function open(offer?: Partial<Offer>) {
    setPrimary(offer?.primary || "student");
    edit(offer);
    fail("");
    window.scrollTo(0, 0);
  }
  function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const offer = {
      ...Object.fromEntries(form),
      usd: Number(form.get("usd")),
      freeDays: Number(form.get("freeDays")),
      freeMonths: Number(form.get("freeMonths")),
      featured: form.has("featured"),
      newOnly: form.has("newOnly"),
      additional: form.getAll("additional").filter((id) => id !== primary),
      topics: form.getAll("topics").filter((c) => c !== form.get("category")),
      countries: String(form.get("countries")).split("|"),
      steps: String(form.get("steps")).trim().split(/\n+/),
    };
    act(draft?.id ? "update" : "create", { offer });
  }
  return (
    <div className="wrap admin">
      <div className="between">
        <h1>Manage perks</h1>
        {items && <button onClick={() => act("logout")}>Sign out</button>}
      </div>
      {!items ? (
        <form
          className="box form max-w-md"
          onSubmit={(e) => {
            e.preventDefault();
            act("login", {
              secret: new FormData(e.currentTarget).get("secret"),
            });
          }}
        >
          <label>
            Admin key
            <input
              name="secret"
              type="password"
              required
              autoComplete="current-password"
            />
          </label>
          <button disabled={busy} className="btn">
            Sign in
          </button>
        </form>
      ) : draft ? (
        <form onSubmit={submit} className="box form editor">
          <h2 className="full">{draft.id ? "Edit perk" : "New perk"}</h2>
          <fieldset className="full adminchoices">
            <legend>Visibility</legend>
            <label>
              <input
                type="checkbox"
                name="featured"
                defaultChecked={draft.featured}
              />
              Featured
            </label>
            <label>
              <input
                type="checkbox"
                name="newOnly"
                defaultChecked={draft.newOnly}
              />
              New users only
            </label>
          </fieldset>
          <fieldset className="full adminchoices">
            <legend>Also show in</legend>
            {sections
              .filter((x) => x.id !== primary)
              .map((x) => (
                <label key={x.id}>
                  <input
                    type="checkbox"
                    name="additional"
                    value={x.id}
                    defaultChecked={draft.additional?.includes(x.id)}
                  />
                  {x.title}
                </label>
              ))}
          </fieldset>
          <details className="full">
            <summary>Additional categories</summary>
            <div className="adminchoices">
              {categories.map((c) => (
                <label key={c}>
                  <input
                    type="checkbox"
                    name="topics"
                    value={c}
                    defaultChecked={draft.topics?.includes(c)}
                  />
                  {c}
                </label>
              ))}
            </div>
          </details>
          {(Object.keys(fields) as Key[]).map((k) => {
            const value = draft[k],
              text = Array.isArray(value)
                ? value.join(k === "steps" ? "\n" : "|")
                : (value ??
                  (k === "usd" || k === "freeMonths" || k === "freeDays"
                    ? 0
                    : k === "status"
                      ? "Unconfirmed"
                      : ""));
            const multi = [
              "steps",
              "features",
              "proof",
              "renewal",
              "description",
              "duration",
              "countries",
              "about",
            ].includes(k);
            return (
              <label className={multi ? "full" : ""} key={k}>
                {fields[k]}
                {choices[k] ? (
                  <select
                    required
                    name={k}
                    defaultValue={text}
                    onChange={
                      k === "primary"
                        ? (e) => setPrimary(e.target.value)
                        : undefined
                    }
                  >
                    {choices[k].map((v) => (
                      <option value={v} key={v}>
                        {k === "primary"
                          ? sections.find((s) => s.id === v)?.title
                          : v}
                      </option>
                    ))}
                  </select>
                ) : multi ? (
                  <textarea
                    name={k}
                    required={!["features", "proof", "renewal"].includes(k)}
                    defaultValue={text}
                    rows={k === "steps" ? 5 : 2}
                  />
                ) : (
                  <input
                    name={k}
                    required={
                      ![
                        "verified",
                        "starts",
                        "deadline",
                        "deadlineAt",
                      ].includes(k)
                    }
                    readOnly={!!draft.id && k === "slug"}
                    type={
                      ["verified", "starts", "deadline"].includes(k)
                        ? "date"
                        : ["usd", "freeMonths", "freeDays"].includes(k)
                          ? "number"
                          : ["url", "source", "terms"].includes(k)
                            ? "url"
                            : "text"
                    }
                    defaultValue={text}
                    step={
                      ["usd", "freeMonths", "freeDays"].includes(k)
                        ? "any"
                        : undefined
                    }
                  />
                )}
              </label>
            );
          })}
          <button type="button" className="btn outline" onClick={() => open()}>
            Cancel
          </button>
          <button className="btn" disabled={busy}>
            Save perk
          </button>
        </form>
      ) : (
        <>
          <Analytics />
          <div className="between">
            <p>
              {items.length} unique benefits ·{" "}
              {items.filter((o) => availability(o) === "Available").length}{" "}
              available · {items.filter((o) => soon(o)).length} expiring soon
            </p>
            <button className="btn" onClick={() => open({})}>
              Add perk
            </button>
          </div>
          <div className="admincounts">
            {sections.map((x) => (
              <button
                className="box"
                key={x.id}
                onClick={() => {
                  setSection(x.id);
                  document.getElementById("catalog")?.scrollIntoView();
                }}
              >
                <strong>
                  {
                    items.filter(
                      (o) =>
                        inSection(o, x.id) && availability(o) === "Available",
                    ).length
                  }
                </strong>
                {x.title}
              </button>
            ))}
          </div>
          <h2>Review queue ({queue.length})</h2>
          <p>
            Verify the source before publishing. Dismiss suggestions after
            review.
          </p>
          {!queue.length ? (
            <p className="box">No submissions or reports waiting.</p>
          ) : (
            queue.map((s) => (
              <div key={s.id} className="box">
                <strong>
                  {s.kind === "report" ? "Report" : "Suggestion"} · {s.name}
                </strong>
                <p>{s.message}</p>
                <a
                  className="textlink"
                  href={s.url}
                  target="_blank"
                  rel="noreferrer"
                >
                  {s.url}
                </a>
                <div className="row mt-4">
                  {s.kind === "suggest" ? (
                    <button
                      className="btn"
                      onClick={() =>
                        open({
                          name: s.name,
                          source: s.url,
                          url: s.url,
                          description: s.message,
                        })
                      }
                    >
                      Review as new perk
                    </button>
                  ) : (
                    <button
                      className="btn"
                      onClick={() => {
                        const entry = items.find((x) => x.name === s.name);
                        if (entry) open(entry);
                        else notify("This listing has been removed");
                      }}
                    >
                      Check listing
                    </button>
                  )}
                  <button
                    disabled={busy}
                    onClick={() => {
                      if (confirm("Dismiss this entry?"))
                        act("dismiss", { id: s.id });
                    }}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            ))
          )}
          <h2 id="catalog">Catalog</h2>
          <select
            value={section}
            onChange={(e) => setSection(e.target.value)}
            className="searchinput mb-3"
            aria-label="Admin section"
          >
            <option value="">All sections</option>
            {sections.map((x) => (
              <option key={x.id} value={x.id}>
                {x.title}
              </option>
            ))}
          </select>
          <input
            type="search"
            className="searchinput"
            placeholder="Find an offer"
            aria-label="Find an offer"
            value={query}
            onChange={(e) => search(e.target.value)}
          />
          <div className="box">
            {items
              .filter((o) => inSection(o, section) && matches(o, query))
              .map((o) => (
                <div key={o.slug} className="between">
                  <div>
                    <strong>{o.name}</strong>
                    <p>
                      {availability(o)} {o.featured ? "· Featured" : ""} ·{" "}
                      {displayDate(o.verified)}
                    </p>
                  </div>
                  <div className="flex gap-5">
                    <button className="textlink" onClick={() => open(o)}>
                      Edit
                    </button>
                    <button
                      disabled={busy}
                      onClick={() => {
                        if (
                          confirm("Remove " + o.name + " from the directory?")
                        )
                          act("delete", { id: o.slug });
                      }}
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
          </div>
        </>
      )}
      {error && (
        <p role="alert" className="my-4">
          {error}
        </p>
      )}
    </div>
  );
}
