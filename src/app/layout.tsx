import type { Metadata, Viewport } from "next";
import "./globals.css";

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
    <html lang="id">
      <body className="min-h-screen bg-[#111214] font-sans text-[#F3F4F6] antialiased selection:bg-[#3B82F6]/30 selection:text-white">
        {children}
      </body>
    </html>
  );
}
