"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { ThemeConfig, ThemeType } from "@/lib/theme-manager";

interface ThemeContextType {
  config: ThemeConfig;
  activeTheme: ThemeType;
  enableFallingEffect: boolean;
  enableDecorations: boolean;
  userEffectEnabled: boolean;
  toggleUserEffect: () => void;
  updateThemeConfig: (newConfig: ThemeConfig) => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({
  children,
  initialConfig,
}: {
  children: React.ReactNode;
  initialConfig: ThemeConfig;
}) {
  const [config, setConfig] = useState<ThemeConfig>(initialConfig);
  const [userEffectEnabled, setUserEffectEnabled] = useState<boolean>(true);

  useEffect(() => {
    setConfig((prev) => {
      if (
        prev.activeTheme === initialConfig.activeTheme &&
        prev.enableFallingEffect === initialConfig.enableFallingEffect &&
        prev.enableDecorations === initialConfig.enableDecorations &&
        prev.updatedAt === initialConfig.updatedAt
      ) {
        return prev;
      }

      return initialConfig;
    });
  }, [initialConfig]);

  // Khôi phục tùy chọn cá nhân từ localStorage (ví dụ khách tắt tuyết)
  useEffect(() => {
    try {
      const saved = localStorage.getItem("phee_user_effect_enabled");
      if (saved !== null) {
        setUserEffectEnabled(saved === "true");
      }
    } catch {
      // Bỏ qua nếu môi trường không hỗ trợ localStorage
    }
  }, []);

  // Cập nhật thuộc tính data-theme lên thẻ <html>
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", config.activeTheme);
  }, [config.activeTheme]);

  const toggleUserEffect = () => {
    setUserEffectEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem("phee_user_effect_enabled", String(next));
      } catch {}
      return next;
    });
  };

  const updateThemeConfig = (newConfig: ThemeConfig) => {
    setConfig(newConfig);
  };

  const effectiveFallingEffect = config.enableFallingEffect && userEffectEnabled;

  return (
    <ThemeContext.Provider
      value={{
        config,
        activeTheme: config.activeTheme,
        enableFallingEffect: effectiveFallingEffect,
        enableDecorations: config.enableDecorations,
        userEffectEnabled,
        toggleUserEffect,
        updateThemeConfig,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme phải được sử dụng bên trong ThemeProvider");
  }
  return context;
}
