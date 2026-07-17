import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "FootScore - Complete Football Hub",
  description: "Build your team, manage players, create lineups, rate performances, post news",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-[#0b1120] text-white antialiased min-h-screen">{children}</body>
    </html>
  );
}
