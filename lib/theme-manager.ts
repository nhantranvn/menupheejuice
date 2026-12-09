import { prisma } from "@/lib/prisma";

export type ThemeType = "default" | "christmas" | "tet";

export interface ThemeConfig {
  activeTheme: ThemeType;
  enableFallingEffect: boolean; // Tuyết rơi hoặc Hoa đào/mai rơi
  enableDecorations: boolean; // Dây đèn Noel hoặc Lồng đèn Tết
  updatedAt: string;
}

const DEFAULT_SETTINGS_ID = "default";

const DEFAULT_CONFIG: ThemeConfig = {
  activeTheme: "default",
  enableFallingEffect: true,
  enableDecorations: true,
  updatedAt: new Date(0).toISOString(),
};

function normalizeThemeType(value: string | null | undefined): ThemeType {
  if (value === "christmas" || value === "tet") {
    return value;
  }
  return "default";
}

function shouldSkipDatabase() {
  return process.env.NEXT_PHASE === "phase-production-build" || !process.env.DATABASE_URL;
}

export async function getThemeConfig(): Promise<ThemeConfig> {
  if (shouldSkipDatabase()) {
    return DEFAULT_CONFIG;
  }

  try {
    const settings = await prisma.siteSettings.findUnique({
      where: { id: DEFAULT_SETTINGS_ID },
    });

    if (!settings) {
      return DEFAULT_CONFIG;
    }

    return {
      activeTheme: normalizeThemeType(settings.activeTheme),
      enableFallingEffect: settings.enableFallingEffect,
      enableDecorations: settings.enableDecorations,
      updatedAt: settings.updatedAt.toISOString(),
    };
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      console.warn("Không thể đọc cấu hình theme từ PostgreSQL, dùng cấu hình mặc định.", error);
    }
    return DEFAULT_CONFIG;
  }
}

export async function saveThemeConfig(config: Partial<ThemeConfig>): Promise<ThemeConfig> {
  const current = await getThemeConfig();
  const nextActiveTheme = normalizeThemeType(config.activeTheme ?? current.activeTheme);
  const nextEnableFallingEffect =
    typeof config.enableFallingEffect === "boolean" ? config.enableFallingEffect : current.enableFallingEffect;
  const nextEnableDecorations =
    typeof config.enableDecorations === "boolean" ? config.enableDecorations : current.enableDecorations;

  const saved = await prisma.siteSettings.upsert({
    where: { id: DEFAULT_SETTINGS_ID },
    update: {
      activeTheme: nextActiveTheme,
      enableFallingEffect: nextEnableFallingEffect,
      enableDecorations: nextEnableDecorations,
    },
    create: {
      id: DEFAULT_SETTINGS_ID,
      activeTheme: nextActiveTheme,
      enableFallingEffect: nextEnableFallingEffect,
      enableDecorations: nextEnableDecorations,
    },
  });

  return {
    activeTheme: normalizeThemeType(saved.activeTheme),
    enableFallingEffect: saved.enableFallingEffect,
    enableDecorations: saved.enableDecorations,
    updatedAt: saved.updatedAt.toISOString(),
  };
}
