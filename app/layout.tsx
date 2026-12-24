import type { Metadata, Viewport } from "next";
import { Inter, Rubik } from "next/font/google";
import "./globals.css";
import VoiceMode from "@/components/VoiceMode";
import ServiceWorker from "@/components/ServiceWorker";
import Motion from "@/components/Motion";

const rubik = Rubik({
  subsets: ["latin", "latin-ext", "cyrillic"],
  weight: ["400", "500", "600"],
  variable: "--font-main",
});

// The text; headings and buttons are in Rubik.
const inter = Inter({ subsets: ["latin", "latin-ext", "cyrillic"], variable: "--font-text" });

export const metadata: Metadata = {
  title: "Mirodil — o‘zing yech!",
  description: "AI-помощник для учёбы школьников 1–4 классов: не даёт готовый ответ, а помогает решить самому.",
  applicationName: "Mirodil",
  icons: {
    icon: [
      { url: "/icons/favicon-32.png", sizes: "32x32", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: "/icons/apple-touch-icon.png",
  },
  appleWebApp: { capable: true, title: "Mirodil", statusBarStyle: "default" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#b8acfb",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={`${rubik.variable} ${inter.variable}`}>
      <body>
        {children}
        <VoiceMode />
        <ServiceWorker />
        <Motion />
      </body>
    </html>
  );
}
