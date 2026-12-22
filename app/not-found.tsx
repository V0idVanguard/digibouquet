import Link from "next/link";
import SiteHeader from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="plain">
        <img src="/art/stems/daisy.webp" alt="" width={540} height={923} />
        <h1>There is no bouquet here</h1>
        <p>The link may have been cut short. Ask whoever sent it to copy it again.</p>
        <Link href="/bouquet" className="button">
          Build a bouquet
        </Link>
      </main>
    </>
  );
}
