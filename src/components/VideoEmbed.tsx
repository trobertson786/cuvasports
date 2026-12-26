"use client";

import { useState } from "react";
import Link from "next/link";

const focusOnMount = (el: HTMLIFrameElement | null) => el?.focus();

/**
 * A YouTube video in a 16:9 frame. Nothing is requested from YouTube until the
 * reader presses play: even the youtube-nocookie.com player writes to local
 * storage as soon as it loads, which ICO guidance says needs consent.
 */
export default function VideoEmbed({ id, title }: { id: string; title: string }) {
  const [playing, setPlaying] = useState(false);

  return (
    <>
      <div className="relative aspect-[16/9] w-full overflow-hidden bg-cuva-navy-950">
        {playing ? (
          <iframe
            // The play button has gone, so focus moves to what replaced it.
            ref={focusOnMount}
            src={`https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?rel=0&autoplay=1`}
            title={title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="absolute inset-0 h-full w-full border-0"
          />
        ) : (
          <button
            type="button"
            onClick={() => setPlaying(true)}
            className="group absolute inset-0 flex h-full w-full flex-col items-center justify-center gap-4 px-6 text-center text-white focus-visible:-outline-offset-4 focus-visible:outline-white!"
          >
            <span
              aria-hidden="true"
              className="flex h-16 w-16 items-center justify-center rounded-full bg-cuva-gold text-cuva-navy-950 transition-transform group-hover:scale-105"
            >
              <svg viewBox="0 0 24 24" className="ml-1 h-7 w-7" fill="currentColor">
                <path d="M7 4.5v15l13-7.5z" />
              </svg>
            </span>
            <span className="font-ui line-clamp-3 text-sm font-semibold sm:text-base">
              <span className="sr-only">Play video: </span>
              {title}
            </span>
          </button>
        )}
      </div>
      <p className="font-ui mt-2 text-xs text-cuva-muted">
        The video loads from YouTube when you press play. YouTube (Google) will
        then store information on your device and collect data about your viewing.{" "}
        <Link href="/privacy#video" className="text-cuva-link underline underline-offset-2">
          Privacy
        </Link>
      </p>
    </>
  );
}
