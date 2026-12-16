import { useEffect, useState } from "react";
import { useReducedMotion } from "motion/react";

type OncePlayMediaProps = {
  stillSrc: string;
  gifSrc: string;
  alt: string;
  /** Duration of one GIF play before settling on the still. */
  playMs?: number;
  className?: string;
  imgClassName?: string;
};

/**
 * On mount/reload: play a GIF once, then crossfade to the still.
 * Stays static while the user remains on the page.
 */
export function OncePlayMedia({
  stillSrc,
  gifSrc,
  alt,
  playMs = 3900,
  className = "",
  imgClassName = "",
}: OncePlayMediaProps) {
  const reduced = useReducedMotion();
  const [settled, setSettled] = useState(() => Boolean(reduced));
  const [playSrc] = useState(() => `${gifSrc}${gifSrc.includes("?") ? "&" : "?"}play=${Date.now()}`);

  useEffect(() => {
    if (reduced) {
      setSettled(true);
      return;
    }
    setSettled(false);
    const t = window.setTimeout(() => setSettled(true), playMs);
    return () => window.clearTimeout(t);
  }, [reduced, playMs, gifSrc]);

  return (
    <div className={`once-play ${className}`}>
      <img className={`once-play-still is-visible ${imgClassName}`} src={stillSrc} alt={alt} />
      {!reduced && !settled ? (
        <img className={`once-play-gif is-visible ${imgClassName}`} src={playSrc} alt="" aria-hidden="true" />
      ) : null}
    </div>
  );
}
