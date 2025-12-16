import type { Metadata } from "next";
import { Quicksand } from "next/font/google";
import "./globals.css";

/* ========================================
   🎄 SECRET SANTA - Root Layout
   Sets up fonts, metadata, and base structure
   ======================================== */

const quicksand = Quicksand({
  subsets: ["latin"],
  variable: "--font-quicksand",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_URL || 'http://localhost:3000'),
  title: "Secret Santa ✨ | Make Gift-Giving Iconic",
  description: "Join our Secret Santa gift exchange! Submit your wishes, get matched randomly, and spread holiday cheer. A fun, festive way to celebrate with friends and coworkers.",
  keywords: ["secret santa", "gift exchange", "christmas", "holiday", "wishlist"],
  authors: [{ name: "Secret Santa Team" }],
  openGraph: {
    title: "Secret Santa ✨ | Make Gift-Giving Iconic",
    description: "Join our Secret Santa gift exchange! Submit your wishes, get matched randomly, and spread holiday cheer.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Secret Santa ✨ | Make Gift-Giving Iconic",
    description: "Join our Secret Santa gift exchange! Submit your wishes and spread holiday cheer.",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="scroll-smooth">
      <body className={`${quicksand.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
