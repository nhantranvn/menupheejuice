"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import { ClipboardList, ImagePlus, LogOut, PlusCircle, ShieldCheck, ShoppingBag, Utensils } from "lucide-react";
import { CartNavButton } from "@/components/cart/cart-nav-button";
import { SignOutButton } from "@/components/auth/sign-out-button";

export function NavbarClient() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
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
          { href: "/admin/toppings", label: "Topping", icon: PlusCircle },
          { href: "/admin/menu-items", label: "Quản trị", icon: ImagePlus },
        ]
      : []),
  ];

  function isActiveLink(href: string) {
    if (href === "/menu" || href === "/cart") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-40 border-b border-stone-200/70 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-20 w-full max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex min-w-0 items-center gap-3">
          <Image src="/phee-juice-logo.svg" alt="Phee Juice logo" width={44} height={44} className="h-11 w-11 rounded-2xl object-contain" />
          <div className="min-w-0">
            <p className="text-lg font-semibold">Phee Juice Trần Cung</p>
            <p className="text-sm text-stone-500">Đặt món trực tuyến cho quán nước</p>
            <p className="text-xs text-stone-400">0984.339.499 • 36 ngõ 120 Trần Cung</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          <nav className="hidden items-center gap-2 md:flex">
            <Link
              href="/menu"
              className="rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
            >
              Thực đơn
            </Link>
            <Link
              href="/cart"
              className="rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
            >
              Giỏ hàng
            </Link>
            {isReady && isLoggedIn && !isAdmin ? (
              <Link
                href="/orders"
                className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
              >
                <ClipboardList className="mr-2 h-4 w-4" />
                Đơn của tôi
              </Link>
            ) : null}
            {isReady && isAdmin ? (
              <>
                <Link
                  href="/admin/orders"
                  className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-orange-700 transition hover:bg-orange-50"
                >
                  <ShieldCheck className="mr-2 h-4 w-4" />
                  Đơn hàng
                </Link>
                <Link
                  href="/admin/toppings"
                  className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
                >
                  <PlusCircle className="mr-2 h-4 w-4" />
                  Topping
                </Link>
                <Link
                  href="/admin/menu-items"
                  className="inline-flex items-center rounded-full px-4 py-2 text-sm font-medium text-stone-600 transition hover:bg-stone-100 hover:text-stone-950"
                >
                  <ImagePlus className="mr-2 h-4 w-4" />
                  Quản trị
                </Link>
              </>
            ) : null}
          </nav>

          <CartNavButton />

          {isReady && isLoggedIn && session?.user ? (
            <div className="hidden items-center gap-3 md:flex">
              <div className="text-right">
                <p className="text-sm font-semibold">{session.user.name ?? session.user.email}</p>
                <p className="text-xs uppercase tracking-[0.18em] text-stone-400">{session.user.role}</p>
              </div>
              <SignOutButton />
            </div>
          ) : null}
        </div>
      </div>

      <nav className="border-t border-stone-100 px-4 pb-3 md:hidden">
        <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pt-3 [scrollbar-width:none]">
          {mobileLinks.map((link) => {
            const Icon = link.icon;
            const isActive = isActiveLink(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`inline-flex h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition ${
                  isActive
                    ? "border-orange-200 bg-orange-50 text-orange-700"
                    : "border-stone-200 bg-white text-stone-700 hover:border-orange-200 hover:text-orange-700"
                }`}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}

          {isReady && isLoggedIn ? (
            <button
              type="button"
              className="inline-flex h-11 shrink-0 items-center gap-2 rounded-full border border-stone-200 bg-white px-4 text-sm font-semibold text-stone-700 transition hover:border-stone-300 hover:bg-stone-50"
              onClick={() => signOut({ callbackUrl: "/" })}
            >
              <LogOut className="h-4 w-4" />
              Đăng xuất
            </button>
          ) : null}
        </div>
      </nav>
    </header>
  );
}
