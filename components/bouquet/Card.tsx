import type { BouquetLetter } from "@/types/bouquet";

export const fontClass = (font?: string) =>
  `letter-${["hand", "crimson", "playfair", "dmserif"].includes(font ?? "") ? font : "martian"}`;

export default function Card({ letter, font }: { letter: BouquetLetter; font?: string }) {
  return (
    <article
      className={`letter ${fontClass(font ?? letter.font)}`}
      style={{ backgroundColor: letter.cardColor || "#ffffff" }}
    >
      {letter.recipient && <p>Dear {letter.recipient}</p>}
      {letter.message && <div className="letter-body">{letter.message}</div>}
      <p className="letter-sign">
        With love,
        {letter.sender && <span>{letter.sender}</span>}
      </p>
    </article>
  );
}
