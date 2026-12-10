/*
  Warnings:

  - You are about to drop the column `sale_price` on the `products` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX `products_sale_price_idx` ON `products`;

-- AlterTable
ALTER TABLE `products` DROP COLUMN `sale_price`,
    ADD COLUMN `sale_percent` DECIMAL(5, 2) NULL;

-- CreateIndex
CREATE INDEX `products_sale_percent_idx` ON `products`(`sale_percent`);
