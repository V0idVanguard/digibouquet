import { supabase } from "@/lib/supabase";
import Link from "next/link";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      {supabase && <Link href="/garden">Visit the garden</Link>}
      <p>
        Originally created by <a href="https://x.com/pau_wee_">@pau_wee_</a>, forked and customized
        by <a href="https://github.com/rushhiii">@rushhiii</a>.
      </p>
    </footer>
  );
}
