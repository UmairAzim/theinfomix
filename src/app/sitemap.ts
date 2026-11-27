import type { MetadataRoute } from "next";
const paths = ["", "/latest", "/travel", "/technology", "/business", "/lifestyle", "/country-guides", "/blogs", "/about", "/contact"];
export default function sitemap(): MetadataRoute.Sitemap { const root = process.env.APP_URL ?? "https://theinfomix.com"; return paths.map((path) => ({ url: `${root}${path}`, lastModified: new Date(), changeFrequency: "weekly", priority: path === "" ? 1 : 0.7 })); }
