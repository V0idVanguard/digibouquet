import type { Metadata } from "next";
import Builder from "@/components/builder/Builder";

export const metadata: Metadata = { title: "Build a bouquet · Digibouquet" };

interface Props {
  searchParams: Promise<{ mode?: string; with?: string }>;
}

export default async function BuildPage({ searchParams }: Props) {
  const { mode, with: startWith } = await searchParams;
  return (
    <Builder
      mode={mode === "mono" || mode === "color" ? mode : undefined}
      startWith={typeof startWith === "string" ? startWith : undefined}
    />
  );
}
