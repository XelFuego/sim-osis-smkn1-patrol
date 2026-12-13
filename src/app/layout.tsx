import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "SIM-OSIS SMK Negeri 1 Patrol | Portal Resmi & Manajemen Kegiatan",
  description:
    "Sistem Informasi Manajemen OSIS SMK Negeri 1 Patrol — Portal berita kegiatan, program kerja, arsip administrasi, dan transparansi kepengurusan.",
  icons: {
    icon: "/logo-osis.png",
    apple: "/logo-osis.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="antialiased selection:bg-blue-600 selection:text-white">
        {children}
      </body>
    </html>
  );
}
