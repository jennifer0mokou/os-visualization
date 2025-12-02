import type { Metadata } from "next";
import "./globals.css";
import { Header } from "@/components/common/Header";
import { Sidebar } from "@/components/common/Sidebar";

export const metadata: Metadata = {
  title: "操作系统综合实验可视化系统",
  description: "进程管理、IPC通信、信号量同步、CPU调度算法的可视化演示",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body className="font-sans antialiased bg-gray-50">
        <div className="min-h-screen flex">
          {/* 侧边栏导航 */}
          <Sidebar />

          {/* 主内容区域 */}
          <div className="flex-1 flex flex-col bg-gray-50">
            {/* 顶部标题栏 */}
            <Header />

            {/* 页面内容 */}
            <main className="flex-1 p-6">
              {children}
            </main>
          </div>
        </div>
      </body>
    </html>
  );
}
