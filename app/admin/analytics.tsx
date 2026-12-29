"use client";
import { useEffect, useState } from "react";
import {
  Users,
  MousePointerClick,
  LockKeyholeOpen,
  RefreshCw,
} from "lucide-react";
import "./analytics.css";
type Counts = {
  day: string;
  visitors: number;
  clickers: number;
  unlocked: number;
  views: number;
  clicks: number;
  unlocks: number;
};
type Report = { total: Counts; daily: Counts[] };
const metrics = [
  ["Visitors", "visitors", "views", "page views", Users],
  ["X post clickers", "clickers", "clicks", "post clicks", MousePointerClick],
  [
    "Unlocked benefits",
    "unlocked",
    "unlocks",
    "successful unlocks",
    LockKeyholeOpen,
  ],
] as const;
export default function Analytics() {
  const [days, period] = useState("7"),
    [report, set] = useState<Report>(),
    [error, fail] = useState(""),
    [revision, refresh] = useState(0);
  useEffect(() => {
    const abort = new AbortController();
    set(undefined);
    fail("");
    async function load() {
      try {
        const res = await fetch("/api/activity?days=" + days, {
          cache: "no-store",
          signal: abort.signal,
        });
        if (!res.ok)
          throw Error(
            res.status === 401
              ? "Session expired. Sign in again."
              : "Couldn’t load analytics. Try refreshing.",
          );
        const result = await res.json();
        if (!abort.signal.aborted) set(result);
      } catch (e) {
        if (!abort.signal.aborted) fail((e as Error).message);
      }
    }
    void load();
    return () => abort.abort();
  }, [days, revision]);
  const total = report?.total;
  return (
    <section className="insights" aria-labelledby="analytics-heading">
      <div className="insightHead">
        <h2 id="analytics-heading">Website analytics</h2>
        <div>
          <select
            aria-label="Analytics date range"
            value={days}
            onChange={(e) => period(e.target.value)}
          >
            <option value="1">Today</option>
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="0">All time</option>
          </select>
          <button
            aria-label="Refresh analytics"
            title="Refresh analytics"
            onClick={() => refresh((n) => n + 1)}
          >
            <RefreshCw size={16} />
          </button>
        </div>
      </div>
      {error ? (
        <p role="alert">{error}</p>
      ) : !total ? (
        <p role="status">Loading analytics…</p>
      ) : (
        <>
          <div className="metricGrid">
            {metrics.map(([label, key, sum, unit, Icon]) => (
              <div key={key}>
                <div>
                  <Icon size={17} />
                  {label}
                </div>
                <strong>{total[key].toLocaleString()}</strong>
                <small>
                  {total[sum].toLocaleString()} {unit}
                </small>
              </div>
            ))}
          </div>
          <p>
            {total.visitors ? (
              <>
                <b>{((100 * total.unlocked) / total.visitors).toFixed(1)}%</b>{" "}
                of visitors unlocked benefits.{" "}
              </>
            ) : (
              "No activity recorded for this period. "
            )}
            Counts are unique browsers per period. Dates use UTC.
          </p>
          {!!report.daily.length && (
            <details>
              <summary>Daily breakdown</summary>
              <div className="dailyCounts">
                <table>
                  <caption>
                    Unique browsers on active days
                    {days === "0" ? " · Latest 30 active days" : ""}
                  </caption>
                  <thead>
                    <tr>
                      <th>Date</th>
                      <th>Visitors</th>
                      <th>X post clickers</th>
                      <th>Unlocked</th>
                    </tr>
                  </thead>
                  <tbody>
                    {report.daily.map((row) => (
                      <tr key={row.day}>
                        <th scope="row">{row.day}</th>
                        <td>{row.visitors}</td>
                        <td>{row.clickers}</td>
                        <td>{row.unlocked}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          )}
        </>
      )}
    </section>
  );
}
