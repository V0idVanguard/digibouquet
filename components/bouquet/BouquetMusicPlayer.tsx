"use client";

import { useEffect, useMemo, useState } from "react";
import { Play, X } from "lucide-react";
import { getMusicEmbed, normalizeUrl } from "@/lib/music-utils";

const NAMES = { youtube: "YouTube", spotify: "Spotify", soundcloud: "SoundCloud" };
const OEMBED = {
  youtube: "https://www.youtube.com/oembed?format=json&url=",
  spotify: "https://open.spotify.com/oembed?url=",
  soundcloud: "https://soundcloud.com/oembed?format=json&url=",
};

interface Props {
  songUrl?: string;
  songTitle?: string;
}

export default function BouquetMusicPlayer({ songUrl, songTitle }: Props) {
  const embed = useMemo(() => getMusicEmbed(songUrl), [songUrl]);
  const [playing, setPlaying] = useState("");
  const [found, setFound] = useState({ url: "", title: "" });
  const wanted = songTitle?.trim();

  useEffect(() => {
    if (!embed || !songUrl || wanted) return;
    const controller = new AbortController();
    fetch(OEMBED[embed.platform] + encodeURIComponent(normalizeUrl(songUrl)), {
      signal: controller.signal,
    })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => data?.title && setFound({ url: songUrl, title: String(data.title) }))
      // The title is a nicety: without it the player still says where the song is from.
      .catch(() => {});
    return () => controller.abort();
  }, [embed, songUrl, wanted]);

  if (!embed || !songUrl) return null;

  const title = wanted || (found.url === songUrl && found.title) || `A song on ${NAMES[embed.platform]}`;
  const open = playing === embed.embedUrl;

  return (
    <div className="song" data-open={open || undefined}>
      <div className="song-row">
        <button
          type="button"
          className="song-button"
          onClick={() => setPlaying(open ? "" : embed.embedUrl)}
          aria-label={open ? "Stop the song" : `Play ${title}`}
        >
          <span className="song-disc" aria-hidden="true" />
          {open ? <X size={16} strokeWidth={2} /> : <Play size={16} fill="currentColor" strokeWidth={2} />}
        </button>
        <a href={normalizeUrl(songUrl)} target="_blank" rel="noreferrer" className="song-title">
          {title}
        </a>
      </div>
      {open && (
        <iframe
          title={title}
          src={embed.embedUrl}
          allow="autoplay; encrypted-media"
          className={`song-frame is-${embed.platform}`}
        />
      )}
    </div>
  );
}
