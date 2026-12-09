-- AlterTable
ALTER TABLE "Order" ADD COLUMN IF NOT EXISTS "deliveryMethod" TEXT NOT NULL DEFAULT 'STORE_BOOK_SHIPPER',
ADD COLUMN IF NOT EXISTS "pickupTime" TEXT;

-- CreateTable
CREATE TABLE IF NOT EXISTS "SiteSettings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "activeTheme" TEXT NOT NULL DEFAULT 'default',
    "enableFallingEffect" BOOLEAN NOT NULL DEFAULT true,
    "enableDecorations" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SiteSettings_pkey" PRIMARY KEY ("id")
);
