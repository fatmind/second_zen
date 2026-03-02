import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "AI径山三日禅",
  description: "让你的AI分身代替你修行三日 — 在止语中观察自己，在明了中窥见内心",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
