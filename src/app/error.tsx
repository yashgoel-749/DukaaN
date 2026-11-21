"use client";

import { RefreshCw } from "lucide-react";
import Link from "next/link";

export default function ErrorPage({ reset }: { reset: () => void }) {
  return (
    <main className="not-found">
      <RefreshCw size={38} />
      <h1>A small bump in the road.</h1>
      <p>This page could not load. Nothing has been purchased or charged.</p>
      <button className="primary-button" onClick={reset}>
        Try again
      </button>
      <Link href="/">Back to the neighbourhood</Link>
    </main>
  );
}
