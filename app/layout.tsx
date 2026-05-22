import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "小团队任务打卡",
  description: "15 人以内小团队任务分发和完成勾选 MVP"
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
