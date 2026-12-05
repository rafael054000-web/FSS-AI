import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import "./globals.css";


export const metadata: Metadata = {
  title: "FSS AI — assistente da comunidade do FIFA Super Soccer",
  description:
    "Chat com IA (RAG) treinado nos manuais da comunidade do FIFA Super Soccer no Roblox: ataque, meio-campo, defesa e goleiro. Projeto não oficial.",
};

export const viewport: Viewport = { themeColor: "#0f1412" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className={`${GeistSans.variable} ${GeistMono.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
