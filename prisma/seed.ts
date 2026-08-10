import { existsSync, readFileSync } from "fs";
import path from "path";
import { PrismaClient, UserRole } from "@prisma/client";
import { STARTER_MENU, STARTER_TOPPINGS } from "@/lib/constants/starter-menu";
import { hashPassword, normalizeUsername } from "@/lib/password-auth";

function loadEnvFile() {
  const envPath = path.join(process.cwd(), ".env");

  if (!existsSync(envPath)) {
    return;
  }

  const content = readFileSync(envPath, "utf8");

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim().replace(/^['"]|['"]$/g, "");

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

loadEnvFile();

const prisma = new PrismaClient();
const PLACEHOLDER_IMAGE_PREFIX = "https://placehold.co/";

function shouldReplaceImage(currentImageUrl: string | null | undefined) {
  return !currentImageUrl || currentImageUrl.startsWith(PLACEHOLDER_IMAGE_PREFIX);
}

async function main() {
  const adminEmail = process.env.ADMIN_EMAIL?.split(/[,\s;]+/).find(Boolean) ?? "admin@example.com";
  const adminUsername = normalizeUsername("admin");
  const adminPasswordHash = hashPassword("Nhan@#123");

  await prisma.user.upsert({
    where: { email: adminEmail },
    update: {
      name: "Quản trị viên",
      role: UserRole.ADMIN,
      username: adminUsername,
      passwordHash: adminPasswordHash,
    },
    create: {
      name: "Quản trị viên",
      email: adminEmail,
      username: adminUsername,
      passwordHash: adminPasswordHash,
      role: UserRole.ADMIN,
    },
  });

  for (const topping of STARTER_TOPPINGS) {
    await prisma.topping.upsert({
      where: { name: topping.name },
      update: {
        price: topping.price,
        sortOrder: topping.sortOrder,
        isActive: topping.isActive,
      },
      create: {
        name: topping.name,
        price: topping.price,
        sortOrder: topping.sortOrder,
        isActive: topping.isActive,
      },
    });
  }

  let categoryCount = 0;
  let itemLinkCount = 0;
  const seededItemIds = new Set<string>();

  for (const categorySeed of STARTER_MENU) {
    const category = await prisma.menuCategory.upsert({
      where: { name: categorySeed.name },
      update: {
        sortOrder: categorySeed.sortOrder,
      },
      create: {
        name: categorySeed.name,
        sortOrder: categorySeed.sortOrder,
      },
      select: {
        id: true,
      },
    });

    categoryCount += 1;

    for (const itemSeed of categorySeed.items) {
      const existingItem = await prisma.menuItem.findUnique({
        where: { name: itemSeed.name },
        select: {
          id: true,
          imageUrl: true,
          isAvailable: true,
        },
      });

      const menuItem = existingItem
        ? await prisma.menuItem.update({
            where: { id: existingItem.id },
            data: {
              description: itemSeed.description ?? null,
              imageUrl: shouldReplaceImage(existingItem.imageUrl) ? itemSeed.imageUrl ?? null : existingItem.imageUrl,
              isAvailable: existingItem.isAvailable,
            },
            select: { id: true },
          })
        : await prisma.menuItem.create({
            data: {
              name: itemSeed.name,
              description: itemSeed.description ?? null,
              imageUrl: itemSeed.imageUrl ?? null,
              isAvailable: itemSeed.isAvailable,
            },
            select: { id: true },
          });

      seededItemIds.add(menuItem.id);
      itemLinkCount += 1;

      await prisma.menuItemInCategory.upsert({
        where: {
          menuItemId_categoryId: {
            menuItemId: menuItem.id,
            categoryId: category.id,
          },
        },
        update: {
          sortOrder: itemSeed.sortOrder,
        },
        create: {
          menuItemId: menuItem.id,
          categoryId: category.id,
          sortOrder: itemSeed.sortOrder,
        },
      });

      for (const variantSeed of itemSeed.variants) {
        await prisma.menuItemVariant.upsert({
          where: {
            menuItemId_sizeMl: {
              menuItemId: menuItem.id,
              sizeMl: variantSeed.sizeMl,
            },
          },
          update: {
            name: variantSeed.name,
            price: variantSeed.price,
            sortOrder: variantSeed.sortOrder,
          },
          create: {
            menuItemId: menuItem.id,
            name: variantSeed.name,
            sizeMl: variantSeed.sizeMl,
            price: variantSeed.price,
            sortOrder: variantSeed.sortOrder,
          },
        });
      }
    }
  }

  console.log(
    `Đã seed ${categoryCount} danh mục, ${seededItemIds.size} món unique, ${itemLinkCount} liên kết danh mục, ${STARTER_TOPPINGS.length} topping.`,
  );
}

main()
  .catch((error) => {
    console.error("Seed thất bại", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
