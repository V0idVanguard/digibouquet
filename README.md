# Digibouquet

Pick flowers, wrap them, write a card, and send the whole thing as a link. The
person who gets it unwraps the paper and finds the bouquet and your letter.

## How it works

1. **Pick** six to ten stems from twelve hand-drawn flowers. Each has a meaning
   and a birth month.
2. **Arrange** them by dragging, choose the greenery, paper and ribbon, and
   switch between colour and black and white.
3. **Write** the card. Choose its handwriting and paper, and add a song from
   YouTube, Spotify or SoundCloud.
4. **Send** the link.

A half-made bouquet is saved in the browser. Bouquets you send or open are kept
on the home page of that device.

## Run it

Needs Node.js 20 or later and [pnpm](https://pnpm.io).

```bash
pnpm install
pnpm dev
```

It works with no setup: the bouquet travels inside the link. To store bouquets
in [Supabase](https://supabase.com) instead, which gives shorter links and turns
on the garden page, add a `.env.local`:

```env
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
```

## What is where

| Path | Contents |
| --- | --- |
| `app/` | Pages: home, builder, opened bouquet, garden, share image (`card/`) |
| `components/bouquet/` | The drawn bouquet, the card, the unwrapping, the song |
| `components/builder/` | The four steps and the saved draft |
| `components/home/` | The flower bed and kept bouquets |
| `data/data.ts` | Flowers, papers, card colours and faces |
| `lib/` | Layout of the bunch, share links, music links |
| `public/art/` | The artwork as served, in WebP |
| `design/` | Full-size artwork |

Built with Next.js 15, React 19, TypeScript and Tailwind CSS 4.

## Credits

Originally created by [@pau_wee_](https://x.com/pau_wee_), forked and customized
by [@rushhiii](https://github.com/rushhiii).
