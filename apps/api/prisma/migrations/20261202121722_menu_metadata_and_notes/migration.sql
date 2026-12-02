-- AlterTable
ALTER TABLE "Menu" ADD COLUMN     "allergyInfo" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "isDeal" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "spiceLevel" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "note" TEXT;

-- AlterTable
ALTER TABLE "OrderItem" ADD COLUMN     "specialInstructions" TEXT;
