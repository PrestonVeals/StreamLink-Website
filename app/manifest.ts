import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "StreamLink",
    short_name: "StreamLink",
    description: "StreamLink — one team, every game.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d0d1a",
    theme_color: "#7c3aed",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
