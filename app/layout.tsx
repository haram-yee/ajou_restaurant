import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "아주대 정문 맛집 추천",
  description: "아주대학교 정문 근처 영업 중인 맛집을 추천해드립니다",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ko">
      <body className="bg-gray-50 min-h-screen">{children}</body>
    </html>
  );
}
