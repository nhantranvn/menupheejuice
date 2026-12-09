"use client";

import { SessionProvider } from "next-auth/react";
import { CartProvider } from "@/components/cart/cart-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { ThemeConfig } from "@/lib/theme-manager";

export function AppProviders({
  children,
  initialThemeConfig,
}: {
  children: React.ReactNode;
  initialThemeConfig: ThemeConfig;
}) {
  return (
    <SessionProvider>
      <ThemeProvider initialConfig={initialThemeConfig}>
        <CartProvider>{children}</CartProvider>
      </ThemeProvider>
    </SessionProvider>
  );
}
