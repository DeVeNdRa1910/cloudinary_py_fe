import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import SmoothScroll from "@/components/ui/SmoothScroll";
import IgnitionButton from "@/components/ui/IgnitionButton";
import { ThemeProvider } from "@/contexts/ThemeContext";
import ThemeAwareHeader from "@/components/ui/ThemeAwareHeader";
import AudioInitializer from "@/components/ui/AudioInitializer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Image Manager",
  description: "Black + blue image CRUD app (API integration ready)",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-dvh`}
      >
        <AudioInitializer />
        <ThemeProvider>
          <SmoothScroll>
            <div className="min-h-dvh">
              <ThemeAwareHeader />

              <main id="main-content" className="mx-auto w-full max-w-8xl px-6 py-10" data-scroll-section>
                {children}
              </main>
            </div>
          </SmoothScroll>
        </ThemeProvider>
      </body>
    </html>
  );
}
