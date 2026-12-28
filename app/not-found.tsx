import Link from "next/link";
export default function Missing() {
  return (
    <section className="empty">
      <h2>We couldn’t find this perk</h2>
      <p>It may have moved or expired.</p>
      <Link className="btn mx-auto w-fit" href="/#directory">
        Explore all perks
      </Link>
    </section>
  );
}
