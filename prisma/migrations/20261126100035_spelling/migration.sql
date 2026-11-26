/*
  Warnings:

  - You are about to drop the column `whatsup_number` on the `patient_contact` table. All the data in the column will be lost.
  - You are about to drop the column `whatsapp_number` on the `school` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "patient_contact" DROP COLUMN "whatsup_number",
ADD COLUMN     "whatsapp_number" TEXT;

-- AlterTable
ALTER TABLE "school" DROP COLUMN "whatsapp_number";
