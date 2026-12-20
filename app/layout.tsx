import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "The New Year Heist",
  description: "Операция «Последний мандарин». Семейный детектив на четверых.",
  icons: {
    icon: "/favicon.svg",
    shortcut: "/favicon.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased">{children}</body>
    </html>
  );
}
