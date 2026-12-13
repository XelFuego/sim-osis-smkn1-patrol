import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SIM-OSIS SMK Negeri 1 Patrol",
  description:
    "Sistem Informasi Manajemen, Blog Kegiatan, Kesekretariatan, dan Portal Aspirasi OSIS SMK Negeri 1 Patrol",
  icons: {
    icon: "/logo-osis.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id" className="scroll-smooth">
      <body
        className={`${inter.className} antialiased bg-[#fbf9f4] text-[#231f20]`}
      >
        {children}
      </body>
    </html>
  );
}
