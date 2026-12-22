"use client";

import SiteHeader from "@/components/SiteHeader";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <>
      <SiteHeader />
      <main className="plain">
        <h1>This page did not load</h1>
        <p>The flowers are safe. Check your connection, then try again.</p>
        <button type="button" className="button" onClick={reset}>
          Try again
        </button>
      </main>
    </>
  );
}
