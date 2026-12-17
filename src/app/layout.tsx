import type { Metadata, Viewport } from "next";
import { SITE_URL, SITE_DESCRIPTION, publicMetadata } from "@/lib/seo";
import { Bricolage_Grotesque, Geist, Geist_Mono } from "next/font/google";
import NavBar from "@/components/NavBar";
import Footer from "@/components/Footer";
import StickyBookBar from "@/components/StickyBookBar";
import { TEXT_SIZE_SCRIPT } from "@/components/TextSizeToggle";
import ToastProvider from "@/components/ToastProvider";
import MotionProvider from "@/components/motion/MotionProvider";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const display = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  ...publicMetadata("Kids’ party activities", SITE_DESCRIPTION, "/"),
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Partiers | Kids’ party activities",
    template: "%s | Partiers",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#f7f4ee",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${display.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        {/* Constant script (no user input): applies a saved "Larger text" choice before paint. */}
        <script dangerouslySetInnerHTML={{ __html: TEXT_SIZE_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <a href="#main-content" className="skip-link rounded-lg bg-card px-4 py-3 font-medium text-primary shadow-[0_8px_24px_rgba(31,27,22,0.12)]">
          Skip to main content
        </a>
        <MotionProvider>
          <ToastProvider>
            <NavBar />
            <main id="main-content" tabIndex={-1} className="flex-1">{children}</main>
            <Footer />
            <StickyBookBar />
          </ToastProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
