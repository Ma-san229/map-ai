export const metadata = {
  title: "GSI + Mapbox App",
  description: "A simple Next.js app integrating 国土地理院 (GSI) tiles with Mapbox GL"
};

import "./globals.css";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>{children}</body>
    </html>
  );
}