import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ClipAI - Turn Videos into Viral Clips",
  description: "Discover and export the best moments from your videos with AI.",
  applicationName: "ClipAI",
};

export const viewport: Viewport = {
  themeColor: "#604fd2",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
