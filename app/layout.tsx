import type { Metadata, Viewport } from "next";
import { Inter, Hind_Siliguri } from "next/font/google";
import "./globals.css";
import { SimpleModeProvider } from "./components/UI/SimpleModeContext";
import Navbar from "./components/UI/Navbar";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const hindSiliguri = Hind_Siliguri({
  subsets: ["bengali", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-hind-siliguri",
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#10b981",
};

export const metadata: Metadata = {
  title: "Proti-Lipi — Bengali Digital Writing Platform",
  description:
    "Transform handwritten Bengali notebooks into digital books. Scan, edit, and publish Bengali literature with AI-powered OCR, voice input, and smart spell check.",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Proti-Lipi" },
  manifest: "/manifest.json",
  icons: { icon: "/logo.jpg", apple: "/logo.jpg" },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="bn" className={`${inter.variable} ${hindSiliguri.variable}`}>
      <body className="bg-[#fafafc] text-gray-900">
        <SimpleModeProvider>
          <Navbar />
          <main>{children}</main>
        </SimpleModeProvider>
      </body>
    </html>
  );
}
