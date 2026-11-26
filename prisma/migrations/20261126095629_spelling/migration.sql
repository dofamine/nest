/*
  Warnings:

  - You are about to drop the column `whatsup_number` on the `patient` table. All the data in the column will be lost.
  - You are about to drop the column `whatsup_number` on the `school` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "patient" DROP COLUMN "whatsup_number",
ADD COLUMN     "whatsapp_number" TEXT;

-- AlterTable
ALTER TABLE "school" DROP COLUMN "whatsup_number",
ADD COLUMN     "whatsapp_number" TEXT;
