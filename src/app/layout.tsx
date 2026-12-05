import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { SettingsProvider } from "@/components/Settings";
import { themeBootScript } from "@/lib/theme-script";
import "./globals.css";

export const metadata: Metadata = {
  title: "FSS AI: community assistant for FIFA Super Soccer",
  description:
    "AI chat (RAG) built on the FIFA Super Soccer (Roblox) community guides: attack, midfield, defense and goalkeeping. Unofficial project.",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-theme="white"
      suppressHydrationWarning
      className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body>
        <SettingsProvider>{children}</SettingsProvider>
      </body>
    </html>
  );
}
