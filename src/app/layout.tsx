import type { Metadata } from "next";
import Link from "next/link";
import { Noto_Sans_JP, Manrope } from "next/font/google";
import "./globals.css";
import { Nav } from "@/components/Nav";

const noto = Noto_Sans_JP({
  variable: "--font-noto",
  subsets: ["latin"],
  weight: ["400", "500", "700", "800", "900"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: "FX Vantage - その相場観、どこまで通用する？",
  description: "FXの見通しを共有し、みんなの予想と自分の立ち位置が見えるコミュニティ。",
  icons: {
    icon: "/icon.svg",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${noto.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Nav />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-[#E7E9EE] bg-white/60">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-6 text-xs text-[#7A8699] sm:px-8">
            <div>© FX Vantage</div>
            <div className="flex gap-4">
              <Link href="/rules" className="hover:text-[#344054]">ルール</Link>
              <Link href="/terms" className="hover:text-[#344054]">利用規約</Link>
              <Link href="/privacy" className="hover:text-[#344054]">プライバシー</Link>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
