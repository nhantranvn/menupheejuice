import type { Metadata } from "next";
import "./globals.css";
import { FloatingPhoneButton } from "@/components/layout/floating-phone-button";
import { NavbarClient } from "@/components/layout/navbar-client";
import { AppProviders } from "@/components/providers/app-providers";
import { FestivalCanvas } from "@/components/festival/festival-canvas";
import { FestivalDecorations } from "@/components/festival/festival-decorations";
import { getThemeConfig } from "@/lib/theme-manager";

export const metadata: Metadata = {
  title: "Phee Juice Trần Cung",
  description: "Đặt món trực tuyến cho Phee Juice Trần Cung với Next.js 14, Prisma và Auth.js",
};

export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const themeConfig = await getThemeConfig();

  return (
    <html lang="vi" data-theme={themeConfig.activeTheme}>
      <body className="min-h-screen antialiased selection:bg-orange-500/20">
        <AppProviders initialThemeConfig={themeConfig}>
          <FestivalCanvas />
          <FestivalDecorations />
          <div className="relative min-h-screen overflow-x-clip">
            <div className="relative">
              <NavbarClient />
              <main className="mx-auto flex min-h-[calc(100vh-80px)] w-full max-w-7xl flex-col px-4 pb-12 pt-6 sm:px-6 lg:px-8">
                {children}
              </main>
              <FloatingPhoneButton />
            </div>
          </div>
        </AppProviders>
      </body>
    </html>
  );
}
