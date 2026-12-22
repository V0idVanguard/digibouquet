import type { Metadata } from "next";
import Link from "next/link";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import Stage from "@/components/bouquet/Stage";
import { cleanBouquet, stemsFromBouquet } from "@/lib/bouquet-utils";
import { supabase } from "@/lib/supabase";

export const metadata: Metadata = { title: "Our garden · Digibouquet" };
export const revalidate = 60;

/** Only the flowers are asked for. Letters never leave the database for this page. */
async function latest() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from("bouquets")
    .select("id, created_at, mode, flowers, greenery, flowerOrder, wrap:letter->>wrap, layout:letter->layout")
    .order("created_at", { ascending: false })
    .limit(60);
  if (error) throw new Error(`The garden could not be read: ${error.message}`);
  return data.flatMap((row) => {
    const bouquet = cleanBouquet({ ...row, letter: { wrap: row.wrap, layout: row.layout } });
    return bouquet ? [{ id: String(row.id), made: new Date(row.created_at), bouquet }] : [];
  });
}

export default async function GardenPage() {
  const garden = await latest();
  return (
    <>
      <SiteHeader />
      <main className="garden">
        <h1>Our garden</h1>
        <p className="lead">
          {garden.length
            ? "Bouquets people have sent lately. Their letters stay private."
            : "Nothing is growing here yet."}
        </p>
        {garden.length ? (
          <ul>
            {garden.map(({ id, made, bouquet }) => (
              <li key={id}>
                <Stage stems={stemsFromBouquet(bouquet)} mode={bouquet.mode} greenery={bouquet.greenery} wrap={bouquet.letter.wrap} />
                <time dateTime={made.toISOString()}>
                  {made.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })}
                </time>
              </li>
            ))}
          </ul>
        ) : (
          <Link href="/bouquet" className="button">
            Build a bouquet
          </Link>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
