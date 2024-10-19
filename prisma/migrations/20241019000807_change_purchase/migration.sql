/*
  Warnings:

  - You are about to drop the `PurchasePart` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PurchaseRole` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `PurchaseUser` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `_PartPurchases` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `buyer_id` to the `Purchase` table without a default value. This is not possible if the table is not empty.
  - Added the required column `part_id` to the `Purchase` table without a default value. This is not possible if the table is not empty.
  - Added the required column `seller_id` to the `Purchase` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "PurchasePart" DROP CONSTRAINT "PurchasePart_part_id_fkey";

-- DropForeignKey
ALTER TABLE "PurchasePart" DROP CONSTRAINT "PurchasePart_purchase_id_fkey";

-- DropForeignKey
ALTER TABLE "PurchaseUser" DROP CONSTRAINT "PurchaseUser_purchase_id_fkey";

-- DropForeignKey
ALTER TABLE "PurchaseUser" DROP CONSTRAINT "PurchaseUser_user_id_fkey";

-- DropForeignKey
ALTER TABLE "_PartPurchases" DROP CONSTRAINT "_PartPurchases_A_fkey";

-- DropForeignKey
ALTER TABLE "_PartPurchases" DROP CONSTRAINT "_PartPurchases_B_fkey";

-- AlterTable
ALTER TABLE "Purchase" ADD COLUMN     "buyer_id" INTEGER NOT NULL,
ADD COLUMN     "part_id" INTEGER NOT NULL,
ADD COLUMN     "seller_id" INTEGER NOT NULL;

-- DropTable
DROP TABLE "PurchasePart";

-- DropTable
DROP TABLE "PurchaseRole";

-- DropTable
DROP TABLE "PurchaseUser";

-- DropTable
DROP TABLE "_PartPurchases";

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_seller_id_fkey" FOREIGN KEY ("seller_id") REFERENCES "Seller"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_buyer_id_fkey" FOREIGN KEY ("buyer_id") REFERENCES "Buyer"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Purchase" ADD CONSTRAINT "Purchase_part_id_fkey" FOREIGN KEY ("part_id") REFERENCES "Part"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
