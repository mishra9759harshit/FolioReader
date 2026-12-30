import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FolioReader — Private by Design | Download",
  description:
    "Device-ready Android APK builds split from app-release.aab by Android OS version and CPU architecture for FolioReader.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased bg-black text-white">{children}</body>
    </html>
  );
}
