import type { MetadataRoute } from "next";

// Web app manifest: lets the site be installed as an app (home-screen icon,
// full screen, no browser bar). The Android (TWA) app for Google Play reads
// the same file, see docs/google-play.md, step 4.1.
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Mirodil — o‘zing yech!",
    short_name: "Mirodil",
    description: "1–4-sinf o‘quvchilari uchun AI yordamchi: tayyor javob bermaydi, o‘zing yechishga yordam beradi.",
    lang: "uz",
    dir: "ltr",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#fff7ea",
    theme_color: "#fff7ea",
    categories: ["education", "kids"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-192.png", sizes: "192x192", type: "image/png", purpose: "maskable" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
