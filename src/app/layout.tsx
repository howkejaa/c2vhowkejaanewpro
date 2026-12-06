import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Fraunces, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const fontSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-sans",
});

const fontBrand = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-brand",
});

const fontMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "C2v KeJaa — JavaScript to Video Studio",
  description:
    "Ubah kode JavaScript menjadi video berbingkai rasio dengan sinkronisasi voice dan rendering langsung di perangkat pengguna.",
};

export const viewport: Viewport = {
  themeColor: "#111214",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="id"
      className={`${fontSans.variable} ${fontBrand.variable} ${fontMono.variable}`}
    >
      <body className="min-h-screen bg-[#111214] font-sans text-[#F3F4F6] antialiased selection:bg-[#3B82F6]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
