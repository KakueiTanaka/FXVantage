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

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL ||
  (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "http://localhost:3000");

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "FX Vantage - その相場観、どこまで通用する？",
    template: "%s | FX Vantage",
  },
  description:
    "FXの騰落率を予想して、みんなの見通しや集計と比べられるコミュニティ。USD/JPYなど28通貨ペアに対応。予想実績はレーティングに反映されます。",
  applicationName: "FX Vantage",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    type: "website",
    locale: "ja_JP",
    url: "/",
    siteName: "FX Vantage",
    title: "FX Vantage - その相場観、どこまで通用する？",
    description:
      "FXの騰落率を予想して、みんなの見通しや集計と比べられるコミュニティ。28通貨ペア対応。",
    images: [{ url: "/icon.svg", alt: "FX Vantage" }],
  },
  twitter: {
    card: "summary",
    title: "FX Vantage - その相場観、どこまで通用する？",
    description:
      "FXの騰落率を予想して、みんなの見通しや集計と比べられるコミュニティ。",
    images: ["/icon.svg"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
    apple: "/icon.svg",
  },
  category: "finance",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja" className={`${noto.variable} ${manrope.variable}`}>
      <body className="min-h-screen flex flex-col">
        <Nav />
        <div className="flex-1">{children}</div>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebSite",
              name: "FX Vantage",
              url: siteUrl,
              description: "FXの騰落率を予想して、みんなの見通しや集計と比べられるコミュニティ。",
              inLanguage: "ja",
            }),
          }}
        />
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
