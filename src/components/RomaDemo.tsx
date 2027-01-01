import { existsSync } from "fs";
import path from "path";
import { RomaDemoVideo } from "@/components/RomaDemoVideo";

const ROMA_DIR = path.join(process.cwd(), "public", "roma");
const FALLBACK = "/roma/arbol-fallback.jpg";

function hasPublic(name: string) {
  return existsSync(path.join(ROMA_DIR, name));
}

export function RomaDemo() {
  const hasMp4 = hasPublic("roma-demo.mp4");
  const hasWebm = hasPublic("roma-demo.webm");
  const hasVideo = hasMp4 || hasWebm;
  const poster = hasPublic("roma-demo-poster.jpg") ? "/roma/roma-demo-poster.jpg" : FALLBACK;

  return (
    <figure className="roma-demo">
      {hasVideo ? (
        <RomaDemoVideo hasMp4={hasMp4} hasWebm={hasWebm} poster={poster} />
      ) : (
        <div className="roma-demo-phone">
          <img
            className="roma-demo-still"
            src={FALLBACK}
            alt="Árbol vivo de ROMA"
            width={540}
            height={1169}
            loading="lazy"
            decoding="async"
          />
        </div>
      )}
    </figure>
  );
}
