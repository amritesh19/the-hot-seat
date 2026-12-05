import Link from "next/link";

export default function NotFound() {
  return (
    <main className="shell" style={{ maxWidth: 640, paddingTop: 96 }}>
      <div className="stage-card">
        <div className="kicker-label">404 · Room not found</div>
        <h1 className="hero-title" style={{ fontSize: "2.4rem", marginTop: 8 }}>
          This interview room doesn’t exist.
        </h1>
        <p className="hero-lead" style={{ marginBottom: 20 }}>
          Head back to the lobby to pick one of the 4 grounded PM &amp; AI PM rooms.
        </p>
        <Link href="/" className="primary-btn" style={{ textDecoration: "none" }}>
          Back to All Rooms →
        </Link>
      </div>
    </main>
  );
}
