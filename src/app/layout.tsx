import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, JetBrains_Mono } from "next/font/google";
import "./globals.css";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { LocaleProvider } from "@/lib/i18n/provider";
import { getSiteUrl, OG_IMAGE, SITE_NAME } from "@/lib/seo";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-space",
  weight: ["500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jb",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "图解ML · Visual ML — 拖一下参数，看懂机器学习",
    template: "%s · 图解ML",
  },
  description:
    "Learn Machine Learning by Seeing, Exploring and Asking. 44 门系统课程、72 个知识点、12 个真实计算驱动的交互实验与 AI Tutor 伴学。一个以交互式可视化为核心、由 AI Agent 提供伴随式辅导的机器学习学习平台。",
  applicationName: "图解ML · Visual ML",
  keywords: [
    "机器学习",
    "深度学习",
    "交互式可视化",
    "AI4Science",
    "Transformer",
    "Attention",
    "梯度下降",
    "反向传播",
    "图解ML",
    "Visual ML",
    "machine learning visualization",
  ],
  authors: [{ name: "图解ML · Visual ML" }],
  creator: "图解ML · Visual ML",
  alternates: { canonical: "/" },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-image-preview": "large" },
  },
  openGraph: {
    type: "website",
    siteName: SITE_NAME,
    locale: "zh_CN",
    alternateLocale: ["en_US"],
    url: "/",
    title: "图解ML · Visual ML — 拖一下参数，看懂机器学习",
    description:
      "44 门系统课程 · 72 个知识点 · 12 个真实计算实验 · AI Tutor 伴学。Learn Machine Learning by Seeing, Exploring and Asking.",
    images: [OG_IMAGE],
  },
  twitter: {
    card: "summary_large_image",
    title: "图解ML · Visual ML — 拖一下参数，看懂机器学习",
    description:
      "44 门系统课程 · 72 个知识点 · 12 个真实计算实验 · AI Tutor 伴学。",
    images: [OG_IMAGE.url],
  },
  appleWebApp: {
    capable: true,
    title: "图解ML",
    statusBarStyle: "default",
  },
  icons: {
    apple: "/icons/apple-touch-icon.png",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-CN"
      data-scroll-behavior="smooth"
      className={`h-full antialiased ${inter.variable} ${spaceGrotesk.variable} ${jetbrainsMono.variable}`}
    >
      <body className="flex min-h-full flex-col">
        <LocaleProvider>
          <SiteHeader />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </LocaleProvider>
      </body>
    </html>
  );
}
