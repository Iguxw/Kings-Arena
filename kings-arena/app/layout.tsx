import type { Metadata } from "next";
import "./globals.css";
import "./console.css";
import "./broadcast.css";

export const metadata: Metadata = {
  title: "Kings Arena · Gestão e transmissão",
  description: "Plataforma de gestão de torneios e transmissão de esports.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body className="antialiased">{children}</body>
    </html>
  );
}
