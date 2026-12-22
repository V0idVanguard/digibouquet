import type { ReactNode } from "react";
import type { Metadata, Viewport } from "next";
import {
  Crimson_Text,
  DM_Serif_Display,
  Hanken_Grotesk,
  Martian_Mono,
  Newsreader,
  Nothing_You_Could_Do,
  Playfair_Display,
} from "next/font/google";
import "../styles/globals.css";

const newsreader = Newsreader({ subsets: ["latin"], axes: ["opsz"], variable: "--face-read" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--face-ui" });

// The card's own faces load only when a card uses them.
const hand = Nothing_You_Could_Do({ weight: "400", subsets: ["latin"], variable: "--face-hand", preload: false });
const martianMono = Martian_Mono({ subsets: ["latin"], variable: "--face-martian", preload: false });
const playfair = Playfair_Display({ subsets: ["latin"], style: ["normal", "italic"], variable: "--face-playfair", preload: false });
const crimsonText = Crimson_Text({ weight: ["400", "600"], subsets: ["latin"], variable: "--face-crimson", preload: false });
const dmSerif = DM_Serif_Display({ weight: "400", subsets: ["latin"], variable: "--face-dmserif", preload: false });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const description = "Create and share a digital flower bouquet.";

export const metadata: Metadata = {
  metadataBase: new URL(host ? `https://${host}` : "http://localhost:3000"),
  title: "Digibouquet",
  description,
  icons: { icon: "/favicon.ico", apple: "/apple-touch-icon.png" },
  openGraph: {
    title: "Digibouquet",
    description,
    type: "website",
    siteName: "Digibouquet",
    images: [{ url: "/metapreview.jpg", width: 1200, height: 630, type: "image/jpeg", alt: "A bed of drawn flowers under the Digibouquet name" }],
  },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#f5f5e8" };

// The light on the page follows the visitor's clock. Set before paint so it never shifts.
const light = `(function(){var h=new Date().getHours();document.documentElement.dataset.light=h>=5&&h<11?"morning":h>=17||h<5?"evening":"day"})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  const faces = [newsreader, hanken, hand, martianMono, playfair, crimsonText, dmSerif];
  return (
    <html lang="en" className={faces.map((face) => face.variable).join(" ")} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: light }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
