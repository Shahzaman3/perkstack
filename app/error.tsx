"use client";
export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <section className="empty">
      <h2>We couldn’t load this page</h2>
      <p>Check your connection and try again.</p>
      <button className="btn" onClick={reset}>
        Try again
      </button>
    </section>
  );
}
