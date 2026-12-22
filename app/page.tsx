import SiteFooter from "@/components/SiteFooter";
import FlowerBed from "@/components/home/FlowerBed";
import Kept, { StartButton } from "@/components/home/Kept";

export default function Home() {
  return (
    <div className="home">
      <main className="home-first">
        <div className="home-words">
          <h1>
            <img src="/art/wordmark.webp" alt="Digibouquet" width={1200} height={376} fetchPriority="high" />
          </h1>
          <p>Beautiful flowers, delivered digitally. Pull a stem to begin.</p>
          <div className="home-actions">
            <StartButton />
          </div>
        </div>
        <FlowerBed />
      </main>
      <Kept />
      <SiteFooter />
    </div>
  );
}
