"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ClipboardList, LogOut, Settings, ShieldCheck, ShoppingBag, Utensils } from "lucide-react";
import { CartNavButton } from "@/components/cart/cart-nav-button";
import { FestivalEffectToggle } from "@/components/festival/festival-effect-toggle";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { useTheme } from "@/components/providers/theme-provider";

export function NavbarClient() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const { activeTheme } = useTheme();

  const isReady = status !== "loading";
  const isLoggedIn = Boolean(session?.user);
  const isAdmin = session?.user?.role === "ADMIN";

  const mobileLinks = [
    { href: "/menu", label: "Thực đơn", icon: Utensils },
    { href: "/cart", label: "Giỏ hàng", icon: ShoppingBag },
    ...(isReady && isLoggedIn && !isAdmin ? [{ href: "/orders", label: "Đơn của tôi", icon: ClipboardList }] : []),
    ...(isReady && isAdmin
      ? [
          { href: "/admin/orders", label: "Đơn hàng", icon: ShieldCheck },
          { href: "/admin/settings", label: "Cài đặt", icon: Settings },
        ]
      : []),
  ];

  function isActiveLink(href: string) {
    if (href === "/menu" || href === "/cart") {
      return pathname === href;
    }
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  // Cấu hình style theo theme
  let headerClass = "border-b border-stone-200/70 bg-white/90";
  let brandTitleClass = "text-stone-900";
  let brandSubClass = "text-stone-500";
  let brandContactClass = "text-stone-400";
  let navLinkDesktopClass = "text-stone-600 hover:bg-stone-100 hover:text-stone-950";
  let navLinkDesktopActiveClass = "bg-orange-50 text-orange-600 font-bold";
  let mobileNavWrapperClass = "border-t border-stone-100 bg-white/95";
  let festivalIcon = null;

  if (activeTheme === "christmas") {
    headerClass = "border-b border-amber-400/20 bg-[#071910]/95 shadow-md";
    brandTitleClass = "text-amber-200";
    brandSubClass = "text-stone-300";
    brandContactClass = "text-stone-400";
    navLinkDesktopClass = "text-stone-200 hover:bg-emerald-950/80 hover:text-white";
    navLinkDesktopActiveClass = "bg-gradient-to-r from-red-600 to-emerald-800 text-white font-bold border border-amber-400/60 shadow-sm";
    mobileNavWrapperClass = "border-t border-amber-400/20 bg-[#071910]/95";
    festivalIcon = "🎄";
  } else if (activeTheme === "tet") {
    headerClass = "border-b border-amber-400/30 bg-[#160205]/95 shadow-[0_4px_20px_rgba(0,0,0,0.6)]";
    brandTitleClass = "text-amber-300";
    brandSubClass = "text-amber-100/70";
    brandContactClass = "text-amber-200/50";
    navLinkDesktopClass = "text-amber-200 hover:bg-rose-950/80 hover:text-amber-300";
    navLinkDesktopActiveClass = "bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white font-bold border border-amber-400/70 shadow-sm";
    mobileNavWrapperClass = "border-t border-amber-400/30 bg-[#160205]/95";
    festivalIcon = "🧧";
  }

  function getDesktopLinkClass(href: string) {
    return isActiveLink(href) ? navLinkDesktopActiveClass : navLinkDesktopClass;
  }

  return (
    <header className={`site-header sticky top-0 z-40 backdrop-blur transition-colors ${headerClass}`}>
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="relative shrink-0">
            <Image
              src="/phee-juice-logo.svg"
              alt="Phee Juice logo"
              width={44}
              height={44}
              className="h-11 w-11 rounded-2xl object-contain bg-white/10 p-0.5"
            />
            {festivalIcon && (
              <span className="absolute -bottom-1 -right-1 text-sm leading-none">
                {festivalIcon}
              </span>
            )}
          </Link>
          <div className="min-w-0">
            <Link href="/" className="block">
              <p className={`text-lg font-bold leading-tight ${brandTitleClass}`}>Phee Juice Trần Cung</p>
              <p className={`text-xs sm:text-sm ${brandSubClass}`}>Đặt món trực tuyến cho quán nước</p>
            </Link>
            <a
              href="tel:0984339499"
              className={`text-[11px] sm:text-xs hover:underline inline-flex items-center gap-1 ${brandContactClass}`}
              title="Chạm để gọi hotline quán"
            >
              📞 0984.339.499 • 36 ngõ 120 Trần Cung
            </a>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-2 md:flex">
            <Link
              href="/menu"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${getDesktopLinkClass("/menu")}`}
            >
              Thực đơn
            </Link>
            <Link
              href="/cart"
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${getDesktopLinkClass("/cart")}`}
            >
              Giỏ hàng
            </Link>
            {isReady && isLoggedIn && !isAdmin ? (
              <Link
                href="/orders"
                className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition ${getDesktopLinkClass("/orders")}`}
              >
                <ClipboardList className="mr-2 h-4 w-4" />
                Đơn của tôi
              </Link>
            ) : null}
            {isReady && isAdmin ? (
              <>
                <Link
                  href="/admin/orders"
                  className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition ${getDesktopLinkClass("/admin/orders")}`}
                >
                  <ShieldCheck className="mr-1.5 h-4 w-4" />
                  Đơn hàng
                </Link>
                <Link
                  href="/admin/settings"
                  className={`inline-flex items-center rounded-full px-4 py-2 text-sm font-semibold transition ${getDesktopLinkClass("/admin/settings")}`}
                >
                  <Settings className="mr-1.5 h-4 w-4" />
                  Cài đặt
                </Link>
              </>
            ) : null}
          </nav>

          <div className="flex items-center gap-2">
            <FestivalEffectToggle />
            <CartNavButton />
          </div>

          {isReady && isLoggedIn && session?.user ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="text-right">
                <p className={`text-sm font-semibold ${brandTitleClass}`}>{session.user.name ?? session.user.email}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-stone-400">{session.user.role}</p>
              </div>
              <SignOutButton />
            </div>
          ) : null}
        </div>
      </div>

      {/* Thanh điều hướng Mobile Nav */}
      <nav className={`site-mobile-nav px-4 pb-2.5 transition-colors md:hidden ${mobileNavWrapperClass}`}>
        <div className="flex flex-wrap items-center gap-1.5 pt-2">
          {mobileLinks.map((link) => {
            const Icon = link.icon;
            const isActive = isActiveLink(link.href);

            let linkClass = "border-stone-200 bg-white text-stone-700 hover:border-orange-200 hover:text-orange-700";
            if (isActive) {
              linkClass = "border-orange-300 bg-orange-50 text-orange-700 font-bold";
            }

            if (activeTheme === "christmas") {
              if (isActive) {
                linkClass = "border-amber-400 bg-gradient-to-r from-red-600 to-emerald-800 text-white font-bold shadow-sm";
              } else {
                linkClass = "border-amber-400/20 bg-[#0d281a] text-stone-200 hover:border-amber-400/40 hover:bg-[#123825]";
              }
            } else if (activeTheme === "tet") {
              if (isActive) {
                linkClass = "border-amber-400 bg-gradient-to-r from-red-600 via-rose-600 to-amber-600 text-white font-bold shadow-[0_2px_10px_rgba(225,29,72,0.5)]";
              } else {
                linkClass = "border-amber-400/30 bg-[#2b050b] text-amber-200 hover:border-amber-400 hover:bg-[#380710]";
              }
            }

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${linkClass}`}
              >
                <Icon className="h-3.5 w-3.5" />
                {link.label}
              </Link>
            );
          })}

          {isReady && isLoggedIn ? (
            <button
              type="button"
              className={`inline-flex h-9 shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition ${
                activeTheme === "tet"
                  ? "border-amber-400/30 bg-[#2b050b] text-amber-200"
                  : activeTheme === "christmas"
                    ? "border-amber-400/20 bg-[#0d281a] text-stone-200"
                    : "border-stone-200 bg-white text-stone-700"
              }`}
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
