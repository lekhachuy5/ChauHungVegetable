import type { Metadata, Viewport } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const font = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Châu Hưng – Nông sản tươi",
  description: "Đặt rau củ, nông sản tươi theo ngày, gửi đơn qua Zalo.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#15803d",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="vi" className={`${font.variable} antialiased`}>
      <body className="bg-stone-200">
        {/* Khung mobile: trên desktop hiển thị giữa màn hình */}
        <div className="relative mx-auto flex min-h-screen max-w-[480px] flex-col bg-white shadow-xl">
          {children}
        </div>
      </body>
    </html>
  );
}
