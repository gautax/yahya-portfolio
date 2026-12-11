import { assetUrl } from "../lib/urls.ts";

export function ScenePoster() {
  return (
    <picture className="scene-poster" aria-hidden="true">
      <source
        media="(max-width: 900px)"
        srcSet={assetUrl("studio-core-mobile.png")}
      />
      <img
        src={assetUrl("studio-core-desktop.png")}
        alt=""
        width="1440"
        height="900"
        fetchPriority="high"
      />
    </picture>
  );
}
