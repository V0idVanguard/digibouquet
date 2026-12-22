<div align="center">

# Digibouquet

Pick flowers, wrap them, write a card, and send it all as a link.

[![Live site](https://img.shields.io/badge/Live_site-open-9c1d38?style=for-the-badge&logo=vercel&logoColor=white&labelColor=1f4434)](https://digibouquet-rushhiii.vercel.app)
[![Deploy status](https://img.shields.io/github/deployments/V0idVanguard/digibouquet/Production?style=for-the-badge&label=deploy&labelColor=1f4434&color=17362a)](https://github.com/V0idVanguard/digibouquet/deployments)
[![Last commit](https://img.shields.io/github/last-commit/V0idVanguard/digibouquet?style=for-the-badge&labelColor=1f4434&color=17362a)](https://github.com/V0idVanguard/digibouquet/commits/main)

![Next.js 15](https://img.shields.io/badge/Next.js-15-17362a?style=for-the-badge&logo=nextdotjs&logoColor=white&labelColor=1f4434)
![React 19](https://img.shields.io/badge/React-19-17362a?style=for-the-badge&logo=react&logoColor=61dafb&labelColor=1f4434)
![TypeScript 5](https://img.shields.io/badge/TypeScript-5-17362a?style=for-the-badge&logo=typescript&logoColor=6cb2f7&labelColor=1f4434)
![Tailwind CSS 4](https://img.shields.io/badge/Tailwind_CSS-4-17362a?style=for-the-badge&logo=tailwindcss&logoColor=38bdf8&labelColor=1f4434)

<a href="https://digibouquet-rushhiii.vercel.app"><img src=".github/assets/home.webp" alt="The home page: a bed of twelve drawn flowers under the Digibouquet name" width="100%"></a>

</div>

## Opening one

The bouquet arrives wrapped, with a tag. Unwrapping it brings up the flowers one
by one, then the letter.

<img src=".github/assets/unwrap.gif" alt="Paper folds back from a bouquet, the flowers rise, and a handwritten card appears" width="100%">

## Making one

**1. Pick** six to ten stems from twelve hand-drawn flowers. Each has a meaning and
a birth month.

<img src=".github/assets/pick.webp" alt="Choosing flowers from a tray while the bouquet fills beside it" width="100%">

<table>
  <tr>
    <td width="50%"><img src=".github/assets/arrange.webp" alt="Changing the greenery, paper and ribbon"></td>
    <td width="50%"><img src=".github/assets/write.webp" alt="Writing the card in a handwriting face"></td>
  </tr>
  <tr>
    <td valign="top"><b>2. Arrange.</b> Drag the flowers. Choose the greenery, paper and ribbon, in colour or black and white.</td>
    <td valign="top"><b>3. Write.</b> Choose the card's handwriting and colour, and add a song from YouTube, Spotify or SoundCloud.</td>
  </tr>
</table>

**4. Send** the link. In a chat it shows a picture of that bouquet with the names on
its tag. The letter stays out of the preview.

## On a phone

<table>
  <tr>
    <td width="25%"><img src=".github/assets/phone-home.webp" alt="Home page on a phone"></td>
    <td width="25%"><img src=".github/assets/phone-pick.webp" alt="Picking flowers on a phone"></td>
    <td width="25%"><img src=".github/assets/phone-arrange.webp" alt="Arranging on a phone"></td>
    <td width="25%"><img src=".github/assets/phone-write.webp" alt="Writing the card on a phone"></td>
  </tr>
</table>

## Small things

- The page takes its colours from the visitor's clock: morning, day or evening.
- One flower is marked as today's, and it changes daily.
- A half-made bouquet is saved in the browser.
- Bouquets you send or open are kept on the home page of that device.
- Everything works from the keyboard, and motion is off for people who ask for less.

<details>
<summary><b>The twelve flowers and what they mean</b></summary>

| Flower | Meaning | Birth month |
| --- | --- | --- |
| Anemone | Anticipation | September |
| Carnation | Fascination | January |
| Dahlia | Elegance | August |
| Daisy | Innocence | April |
| Lily | Purity | May |
| Orchid | Beauty | October |
| Peony | Romance | May |
| Ranunculus | Radiant charm | March |
| Rose | Love and passion | June |
| Sunflower | Adoration | August |
| Tulip | Perfect love | April |
| Zinnia | Lasting affection | July |

</details>

## Run it

You need Node.js 20 or later and [pnpm](https://pnpm.io).

```bash
git clone https://github.com/V0idVanguard/digibouquet.git
cd digibouquet
pnpm install
pnpm dev
```

Then open <http://localhost:3000>. No setup is needed: each bouquet travels inside
its own link.

### Shorter links with Supabase

To store bouquets in [Supabase](https://supabase.com) instead, add these to
`.env.local`. This also fills the garden page, which shows recent bouquets without
their letters.

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

The app expects a table named `bouquets`, readable and insertable with the anon key:

| Columns | Type |
| --- | --- |
| `id`, `created_at` | Filled in by the database |
| `short_id`, `mode` | Text |
| `flowers`, `letter`, `flowerOrder` | JSON |
| `timestamp` | Big integer |
| `greenery` | Integer |

## What is where

```text
app/                 Pages, plus card/ which draws the share image
components/
  bouquet/           The drawn bouquet, the card, the unwrapping, the song
  builder/           The four steps and the saved draft
  home/              The flower bed and kept bouquets
data/data.ts         Flowers, papers, card colours and faces
lib/                 Layout of the bunch, share links, music links
public/art/          Artwork as served, in WebP
design/              Artwork at full size
```

## Credits

Originally created by [@pau_wee_](https://x.com/pau_wee_), forked and customized by
[@rushhiii](https://github.com/rushhiii). The tag on share images is set in
[Newsreader](https://github.com/productiontype/Newsreader), under the
[Open Font License](assets/fonts/OFL.txt).

## Licence

The code written for this version is under the [MIT License](LICENSE). The drawings
and the remaining original code belong to their authors and are not covered.
[NOTICE.md](NOTICE.md) lists what is and isn't included.
