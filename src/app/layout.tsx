import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-sans",
  subsets: ["latin"],
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ARTMIS — Premium AI Assistant",
  description:
    "A futuristic, product-grade AI conversational interface for chat, code, and image generation.",
  keywords: ["AI", "chatbot", "assistant", "code", "image generation"],
  authors: [{ name: "ARTMIS AI" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body
        className="min-h-full flex flex-col"
        style={{
          fontFamily: "var(--font-sans)",
          background: "var(--color-bg-primary)",
          color: "var(--color-text-primary)",
        }}
      >
        {/* Noise texture overlay */}
        <div className="noise-overlay" />
        {children}
      </body>
    </html>
  );
}
