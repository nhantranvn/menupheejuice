export const dynamic = "force-dynamic";

import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { getThemeConfig } from "@/lib/theme-manager";
import { AdminSettingsHub } from "@/components/admin/admin-settings-hub";

interface PageProps {
  searchParams?: {
    tab?: string;
  };
}

export default async function AdminSettingsPage({ searchParams }: PageProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/menu");
  }

  const currentConfig = await getThemeConfig();

  // Truy vấn danh mục và các món
  const categoriesRaw = await prisma.menuCategory.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: {
      items: {
        orderBy: [{ sortOrder: "asc" }],
        include: {
          menuItem: {
            include: {
              variants: {
                orderBy: [{ sortOrder: "asc" }, { sizeMl: "asc" }],
              },
            },
          },
        },
      },
    },
  });

  const categories = categoriesRaw.map((cat) => ({
    ...cat,
    items: cat.items.map((link) => link.menuItem),
  }));

  // Truy vấn danh sách topping
  const toppings = await prisma.topping.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const defaultTab = (searchParams?.tab === "menu" || searchParams?.tab === "toppings") 
    ? searchParams.tab 
    : "theme";

  return (
    <AdminSettingsHub
      initialConfig={currentConfig}
      categories={categories}
      toppings={toppings}
      defaultTab={defaultTab}
    />
  );
}
