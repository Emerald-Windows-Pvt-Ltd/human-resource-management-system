import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Emerald Windows · HRM",
    template: "%s · Emerald Windows HRM",
  },
  description:
    "Human Resource Management and field-crew attendance for Emerald Windows — fabrication, installation and site survey teams.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
