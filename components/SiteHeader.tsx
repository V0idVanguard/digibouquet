import Link from "next/link";
import type { ReactNode } from "react";

export default function SiteHeader({ children }: { children?: ReactNode }) {
  return (
    <header className="site-header">
      <Link href="/" aria-label="Digibouquet, home">
        <img src="/art/wordmark.webp" alt="Digibouquet" width={1200} height={376} />
      </Link>
      {children}
    </header>
  );
}
