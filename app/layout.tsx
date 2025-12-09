import type { Metadata } from "next";
import { Noto_Sans_JP } from "next/font/google";
import "./globals.css";

const noto = Noto_Sans_JP({
  subsets: ["latin"],
  weight: ["400", "500", "700"]
});

export const metadata: Metadata = {
  title: "日语多表达 | Nihongo Express",
  description: "HiNative 风格的日语多表达学习小站"
};

export default function RootLayout({
  children
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja">
      <body className={noto.className + " bg-soft text-slate-800"}>
        {children}
      </body>
    </html>
  );
}

