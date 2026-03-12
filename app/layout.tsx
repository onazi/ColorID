import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chromapage",
  description: "Extract a website's color palette from a live URL."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
