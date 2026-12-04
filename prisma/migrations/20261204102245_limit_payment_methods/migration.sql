/*
  Warnings:

  - The values [VIETQR,PAYPAL] on the enum `payments_method` will be removed. If these variants are still used in the database, this will fail.
  - The values [VIETQR,PAYPAL] on the enum `payments_method` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterTable
ALTER TABLE `orders` MODIFY `payment_method` ENUM('COD', 'MOMO') NULL;

-- AlterTable
ALTER TABLE `payments` MODIFY `method` ENUM('COD', 'MOMO') NOT NULL;
