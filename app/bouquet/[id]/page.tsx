import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import SiteHeader from "@/components/SiteHeader";
import Unwrap from "@/components/bouquet/Unwrap";
import { cleanBouquet } from "@/lib/bouquet-utils";
import { flowersOnly } from "@/lib/keepsakes";
import { parseBouquetFromShareToken } from "@/lib/share-token";
import { supabase } from "@/lib/supabase";

interface Props {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ d?: string; data?: string }>;
}

/** The first links carried plain JSON, sometimes encoded twice. */
function parsePlain(data: string) {
  for (const read of [() => data, () => decodeURIComponent(data)]) {
    try {
      return cleanBouquet(JSON.parse(read()));
    } catch {
      continue;
    }
  }
  return null;
}

const findRow = cache(async (id: string) => {
  if (!supabase) return null;
  const { data } = await supabase.from("bouquets").select().eq("id", id).maybeSingle();
  return cleanBouquet(data);
});

async function load({ params, searchParams }: Props) {
  const { id } = await params;
  if (id !== "shared") return findRow(id);
  const { d, data } = await searchParams;
  if (typeof d === "string") return parseBouquetFromShareToken(d);
  return typeof data === "string" ? parsePlain(data) : null;
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const bouquet = await load(props);
  // A letter is between two people: keep it out of search results.
  const robots = { index: false, follow: false };
  if (!bouquet) return { title: "Digibouquet", robots };
  const sender = bouquet.letter.sender.trim();
  const title = sender ? `A bouquet from ${sender}` : "A bouquet for you";
  const names = new URLSearchParams({
    d: flowersOnly(bouquet),
    to: bouquet.letter.recipient.replace(/[\s,]+$/, ""),
    from: sender,
  });
  const image = `/card?${names}`;
  return {
    title,
    description: "Open it to unwrap the flowers.",
    robots,
    openGraph: {
      title,
      description: "Open it to unwrap the flowers.",
      type: "website",
      siteName: "Digibouquet",
      images: [{ url: image, width: 1200, height: 630, type: "image/jpeg", alt: "A bouquet of drawn flowers with a paper tag" }],
    },
    twitter: { card: "summary_large_image", images: [image] },
  };
}

export default async function BouquetPage(props: Props) {
  const bouquet = await load(props);
  if (!bouquet) notFound();
  return (
    <>
      <SiteHeader />
      <Unwrap bouquet={bouquet} />
    </>
  );
}
