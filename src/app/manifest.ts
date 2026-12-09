import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "TheInfoMix",
    short_name: "TheInfoMix",
    description: "Information, with context.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#0369a1",
    icons: [{ src: "/icon.svg", sizes: "48x48", type: "image/svg+xml" }],
  };
}
