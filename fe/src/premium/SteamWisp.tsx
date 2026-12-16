type SteamWispProps = {
  variant?: "inline" | "corner-br" | "corner-tl";
  className?: string;
};

/** Soft CSS steam wisps — tinted to cream, no GIF assets. */
export function SteamWisp({ variant = "inline", className = "" }: SteamWispProps) {
  const wisps = (
    <>
      <span className="premium-steam-wisp" />
      <span className="premium-steam-wisp" />
      <span className="premium-steam-wisp" />
    </>
  );

  if (variant === "corner-br") {
    return (
      <div className={`premium-steam--corner premium-steam--br ${className}`} aria-hidden="true">
        {wisps}
      </div>
    );
  }

  if (variant === "corner-tl") {
    return (
      <div className={`premium-steam--corner premium-steam--tl ${className}`} aria-hidden="true">
        {wisps}
      </div>
    );
  }

  return (
    <div className={`premium-steam ${className}`} aria-hidden="true">
      {wisps}
    </div>
  );
}
