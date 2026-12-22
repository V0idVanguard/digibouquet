import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import sharp from "sharp";
import { placeStems, stemsFromBouquet, wrapFor } from "@/lib/bouquet-utils";
import { greens, INK, paper, RIM } from "@/lib/paper";
import { parseBouquetFromShareToken } from "@/lib/share-token";

const UNIT = 5.5;
// Centred, because chat apps often crop the picture to its middle square.
const LEFT = 325;
const TOP = 6;
/** Right edge of the tag, kept inside the middle square. */
const TAG_RIGHT = 905;
const STEMS = [
  { name: "rose", left: -70, top: 150 },
  { name: "daisy", left: 95, top: 300 },
  { name: "lily", left: 795, top: 290 },
  { name: "zinnia", left: 955, top: 150 },
];
const NAMEABLE = /^[\p{Script=Latin}\p{N}\p{P}\s]+$/u;

const art = (name: string) => readFile(path.join(process.cwd(), "public", "art", name));

const shorten = (name: string) => (name.length > 20 ? `${name.slice(0, 19).trimEnd()}…` : name);

/** The paper tag. Names outside the bundled face fall back to "For you". */
async function drawTag(to: string, from: string) {
  const face = await readFile(path.join(process.cwd(), "assets", "fonts", "newsreader.ttf"));
  const first = `For ${NAMEABLE.test(to) ? shorten(to) : "you"}`;
  const second = NAMEABLE.test(from) ? `from ${shorten(from)}` : "";
  const size = Math.min(48, 580 / first.length);
  const width = Math.round(Math.max(190, 56 + Math.max(first.length * size * 0.5, second.length * 14)));
  const height = second ? 116 : 84;
  const image = new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          alignItems: "center", justifyContent: "center", background: "#fdfdf8",
          border: `3px solid ${INK}`, borderRadius: 6, color: INK, fontFamily: "Newsreader",
        }}
      >
        <div style={{ fontSize: size, lineHeight: 1.1, whiteSpace: "nowrap" }}>{first}</div>
        {second && <div style={{ fontSize: 28, whiteSpace: "nowrap", color: "#47544b" }}>{second}</div>}
      </div>
    ),
    { width, height, fonts: [{ name: "Newsreader", data: face }] }
  );
  const { data, info } = await sharp(await image.arrayBuffer())
    .rotate(5, { background: "#0000" })
    .png()
    .toBuffer({ resolveWithObject: true });
  return { input: data, left: TAG_RIGHT - info.width, top: 478 };
}

/** The picture a chat app shows under a shared link: the flowers, never the letter. */
export async function GET(request: Request) {
  const query = new URL(request.url).searchParams;
  const token = query.get("d") ?? "";
  const to = (query.get("to") ?? "").trim();
  const from = (query.get("from") ?? "").trim();
  const bouquet = token.length < 4000 ? parseBouquetFromShareToken(token) : null;
  if (!bouquet) return new Response("No bouquet in this link", { status: 404 });

  const { mode, greenery } = bouquet;
  const wrap = wrapFor(mode, bouquet.letter.wrap);
  const green = greens[greenery];
  const draw = (paths: string) =>
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${100 * UNIT}" height="${112 * UNIT}" viewBox="0 0 100 112" stroke="${INK}" stroke-width=".55" stroke-linejoin="round">${paths}</svg>`
    );
  const greenSize = { width: Math.round(green.width * UNIT), height: Math.round(green.width * green.ratio * UNIT) };
  const greenAt = { left: Math.round(LEFT + green.left * UNIT), top: Math.round(TOP + green.top * UNIT) };

  const rimPoints = RIM.map(([x, y]) => `${(x - green.left) * UNIT},${(y - green.top) * UNIT}`).join(" ");
  const rim = Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${greenSize.width}" height="${greenSize.height}"><polygon points="${rimPoints}"/></svg>`
  );

  const blooms = placeStems(stemsFromBouquet(bouquet)).sort((a, b) => a.z - b.z);
  const layers = await Promise.all([
    ...STEMS.map(async ({ name, left, top }) => {
      const width = 330;
      const crop = { left: Math.max(0, -left), top: 0, width: Math.min(width, 1200 - left) - Math.max(0, -left), height: 630 - top };
      let stem = sharp(await art(`stems/${name}.webp`)).resize(width).extract(crop);
      if (mode === "mono") stem = stem.grayscale();
      return { input: await stem.png().toBuffer(), left: Math.max(0, left), top };
    }),
    { input: draw(`<path d="${paper.back}" fill="${wrap.fold}"/>`), left: LEFT, top: TOP },
    art(`${mode}/bush-${greenery + 1}.webp`).then(async (file) => ({
      input: await sharp(file)
        .resize(greenSize)
        .composite([{ input: rim, blend: "dest-in" }])
        .png()
        .toBuffer(),
      ...greenAt,
    })),
    ...blooms.map(async (stem) => {
      const size = Math.round(stem.size * UNIT);
      const { data, info } = await sharp(await art(`${mode}/${stem.name}.webp`))
        .resize(size, size)
        .rotate(stem.turn, { background: "#0000" })
        .toBuffer({ resolveWithObject: true });
      return {
        input: data,
        left: Math.round(LEFT + stem.x * UNIT - info.width / 2),
        top: Math.round(TOP + stem.y * UNIT - info.height / 2),
      };
    }),
    {
      input: draw(
        `<path d="${paper.skirt}" fill="${wrap.fold}"/><path d="${paper.left}" fill="${wrap.fold}"/><path d="${paper.right}" fill="${wrap.paper}"/>` +
          [paper.tails, paper.loops, paper.knot].map((d) => `<path d="${d}" fill="${wrap.ribbon}"/>`).join("")
      ),
      left: LEFT, top: TOP,
    },
    {
      input: draw('<path d="M51 91 C57 97 61 90 68 95" fill="none" stroke-width=".7"/>'),
      left: LEFT, top: TOP,
    },
    drawTag(to, from),
  ]);

  const image = await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#eaefd9" } })
    .composite(layers)
    .jpeg({ quality: 86 })
    .toBuffer();

  return new Response(new Uint8Array(image), {
    headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=31536000, immutable" },
  });
}
