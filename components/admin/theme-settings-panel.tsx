"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Check, Sparkles, Wand2, RefreshCw } from "lucide-react";
import { useTheme } from "@/components/providers/theme-provider";
import type { ThemeConfig, ThemeType } from "@/lib/theme-manager";

interface Props {
  initialConfig: ThemeConfig;
}

interface ThemeOption {
  id: ThemeType;
  title: string;
  badge: string;
  badgeColor: string;
  subtitle: string;
  description: string;
  previewColors: string[];
  bannerGradient: string;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    id: "default",
    title: "Giao diện Mặc định",
    badge: "Quanh năm",
    badgeColor: "bg-emerald-100 text-emerald-800",
    subtitle: "Giao diện gốc",
    description: "Phong cách chuẩn tươi mát đặc trưng của PHEE JUICE, thanh lịch và tối ưu trải nghiệm gọi món hàng ngày.",
    previewColors: ["#10b981", "#f97316", "#ffffff", "#1c1917"],
    bannerGradient: "from-emerald-500 to-teal-700",
  },
  {
    id: "christmas",
    title: "Theme Giáng Sinh (Noel)",
    badge: "Mùa Lễ Hội",
    badgeColor: "bg-red-100 text-red-800",
    subtitle: "Chủ đề Noel",
    description: "Rực rỡ không khí mùa đông với dây đèn nháy Fairy Lights, hiệu ứng tuyết rơi Canvas và sắc đỏ berry - xanh thông ấm áp.",
    previewColors: ["#c9182b", "#1b4d3e", "#d4af37", "#f8fafc"],
    bannerGradient: "from-red-700 via-rose-800 to-emerald-900",
  },
  {
    id: "tet",
    title: "Theme Tết Nguyên Đán",
    badge: "Xuân Mới 2026",
    badgeColor: "bg-amber-100 text-amber-900",
    subtitle: "Chủ đề Tết 2026",
    description: "Đậm đà sắc xuân với lồng đèn Hội An đỏ thắm, mưa hoa mai hoa đào rơi may mắn và họa tiết vàng kim phú quý tài lộc.",
    previewColors: ["#b91c1c", "#f59e0b", "#ffe494", "#78350f"],
    bannerGradient: "from-red-600 via-rose-600 to-amber-600",
  },
];

export function ThemeSettingsPanel({ initialConfig }: Props) {
  const router = useRouter();
  const { updateThemeConfig } = useTheme();
  const [selectedTheme, setSelectedTheme] = useState<ThemeType>(initialConfig.activeTheme);
  const [enableFalling, setEnableFalling] = useState<boolean>(initialConfig.enableFallingEffect);
  const [enableDecor, setEnableDecor] = useState<boolean>(initialConfig.enableDecorations);
  const [isSaving, setIsSaving] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  async function handleSaveTheme(themeToSave = selectedTheme) {
    setIsSaving(true);
    setMessage(null);

    try {
      const res = await fetch("/api/admin/theme", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          activeTheme: themeToSave,
          enableFallingEffect: enableFalling,
          enableDecorations: enableDecor,
        }),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        setSelectedTheme(themeToSave);
        updateThemeConfig(data.config);
        router.refresh();
        setMessage({ type: "success", text: `Đã áp dụng thành công "${THEME_OPTIONS.find(t => t.id === themeToSave)?.title}"!` });
      } else {
        setMessage({ type: "error", text: data.error || "Có lỗi xảy ra khi lưu giao diện." });
      }
    } catch {
      setMessage({ type: "error", text: "Lỗi kết nối tới máy chủ." });
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-5">
      {/* Thông báo kết quả */}
      {message && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl p-3.5 text-xs sm:text-sm font-semibold transition ${
            message.type === "success"
              ? "border border-emerald-400/40 bg-emerald-950/40 text-emerald-300"
              : "border border-rose-400/40 bg-rose-950/40 text-rose-300"
          }`}
        >
          <Sparkles className="h-4 w-4 shrink-0 text-amber-400" />
          <span>{message.text}</span>
        </div>
      )}

      {/* Lưới các theme lựa chọn dạng Compact */}
      <div className="grid gap-4 sm:grid-cols-3">
        {THEME_OPTIONS.map((theme) => {
          const isActive = selectedTheme === theme.id;

          return (
            <div
              key={theme.id}
              onClick={() => setSelectedTheme(theme.id)}
              className={`surface-stat-box relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border-2 transition-all hover:scale-[1.01] ${
                isActive
                  ? "border-orange-500 shadow-md ring-2 ring-orange-500/30"
                  : "border-stone-200/40 hover:border-amber-400/50"
              }`}
            >
              {/* Preview Banner thanh gọn */}
              <div className={`relative h-16 bg-gradient-to-r ${theme.bannerGradient} px-3.5 py-2.5 text-white flex items-center justify-between`}>
                <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-black uppercase tracking-wider ${theme.badgeColor}`}>
                  {theme.badge}
                </span>

                {isActive && (
                  <div className="flex h-5 w-5 items-center justify-center rounded-full bg-white text-orange-600 shadow-sm">
                    <Check className="h-3 w-3 stroke-[3]" />
                  </div>
                )}

                <div className="absolute bottom-2 left-3.5 flex gap-1">
                  {theme.previewColors.map((color, i) => (
                    <span
                      key={i}
                      className="h-2.5 w-2.5 rounded-full border border-white/40 shadow-sm"
                      style={{ backgroundColor: color }}
                    />
                  ))}
                </div>
              </div>

              {/* Nội dung mô tả ngắn gọn */}
              <div className="flex flex-1 flex-col p-3.5">
                <h3 className="text-sm sm:text-base font-bold">{theme.title}</h3>
                <p className="mt-1 flex-1 text-xs opacity-75 line-clamp-2 leading-relaxed">{theme.description}</p>

                {/* Nút hành động mini */}
                <div className="mt-3 flex items-center justify-between gap-2 border-t border-stone-200/30 pt-2.5">
                  <span className="text-[11px] opacity-60">{theme.subtitle}</span>

                  <button
                    type="button"
                    disabled={isSaving}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleSaveTheme(theme.id);
                    }}
                    className={`shrink-0 whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold transition ${
                      isActive
                        ? "theme-btn-amber"
                        : "bg-orange-600 text-white shadow-sm hover:bg-orange-700"
                    }`}
                  >
                    {isActive ? "Đang áp dụng" : "Kích hoạt"}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Tùy chỉnh hiệu ứng ngày hội dạng Mini Switch */}
      <section className="surface-stat-box rounded-2xl p-4 sm:p-5 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h3 className="flex items-center gap-1.5 text-sm sm:text-base font-bold">
              <Wand2 className="h-4 w-4 text-orange-500" />
              <span>Hiệu ứng lễ hội &amp; Trang trí</span>
            </h3>
            <p className="mt-0.5 text-xs opacity-75">
              Tự động kích hoạt tuyết rơi (Noel) hoặc mưa hoa mai đào &amp; đèn lồng (Tết)
            </p>
          </div>

          <button
            type="button"
            disabled={isSaving}
            onClick={() => handleSaveTheme()}
            className="inline-flex items-center justify-center gap-1.5 self-start sm:self-auto rounded-full bg-orange-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-orange-700 disabled:opacity-50"
          >
            {isSaving ? (
              <>
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <>
                <Check className="h-3.5 w-3.5" />
                <span>Lưu cài đặt</span>
              </>
            )}
          </button>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {/* Toggle rơi hoa/tuyết */}
          <label className="surface-stat-box flex cursor-pointer items-center justify-between rounded-xl p-3 transition hover:border-amber-400">
            <div>
              <p className="text-xs sm:text-sm font-bold">Hiệu ứng rơi động (Canvas)</p>
              <p className="text-[11px] opacity-70">Tuyết rơi (Noel) hoặc hoa rơi (Tết)</p>
            </div>
            <input
              type="checkbox"
              checked={enableFalling}
              onChange={(e) => setEnableFalling(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
            />
          </label>

          {/* Toggle phụ kiện treo viền */}
          <label className="surface-stat-box flex cursor-pointer items-center justify-between rounded-xl p-3 transition hover:border-amber-400">
            <div>
              <p className="text-xs sm:text-sm font-bold">Phụ kiện treo viền đỉnh</p>
              <p className="text-[11px] opacity-70">Dây đèn led Noel hoặc Lồng đèn Hội An</p>
            </div>
            <input
              type="checkbox"
              checked={enableDecor}
              onChange={(e) => setEnableDecor(e.target.checked)}
              className="h-4 w-4 rounded border-stone-300 text-orange-600 focus:ring-orange-500"
            />
          </label>
        </div>
      </section>
    </div>
  );
}
