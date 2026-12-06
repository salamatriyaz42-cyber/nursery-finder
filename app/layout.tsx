import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "City Plant Nursery Finder",
  description:
    "Discover beautiful plants and local nurseries around Talagang, Pakistan.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
