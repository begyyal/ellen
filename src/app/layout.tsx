import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Ellen",
  description: "tag-based image storage.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script src="https://unpkg.com/vconsole@latest/dist/vconsole.min.js"></script>
        <script dangerouslySetInnerHTML={{ __html: "if (typeof window !== 'undefined') { new window.VConsole(); }" }}></script>
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}