import "./globals.css";
import { Inter, Bebas_Neue, JetBrains_Mono } from "next/font/google";
import { AppProvider } from "@/context/AppContext";
import ScrollCameraRail from "@/components/motion/ScrollCameraRail";
import { Toaster } from "react-hot-toast";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

const bebasNeue = Bebas_Neue({
  subsets: ["latin"],
  weight: ["400"],
  variable: "--font-bebas",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata = {
  title: "PulseForge — Strength, Conditioning & Coaching Studio",
  description:
    "An athletic training studio built for strength, conditioning, live coached sessions, nutrition tracking, and direct coach access.",
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`dark h-full antialiased ${inter.variable} ${bebasNeue.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{var t=localStorage.getItem('pulseforge_theme_v2');if(t==='light'){document.documentElement.classList.remove('dark');document.documentElement.classList.add('light');}else{document.documentElement.classList.add('dark');document.documentElement.classList.remove('light');}}catch(e){}",
          }}
        />
      </head>
      <body className="min-h-full flex flex-col font-sans bg-[var(--bg-main)] text-[var(--text-main)] selection:bg-[#e05a2b] selection:text-[#f2ede4]">
        <AppProvider>
          <ScrollCameraRail />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3200,
              style: {
                background: "var(--bg-surface)",
                color: "var(--text-main)",
                border: "1px solid var(--border-main)",
                borderRadius: "10px",
                fontSize: "13px",
                fontFamily: "var(--font-inter), sans-serif",
                boxShadow: "0 12px 32px rgba(0, 0, 0, 0.18)",
              },
            }}
          />
          {children}
        </AppProvider>
      </body>
    </html>
  );
}
