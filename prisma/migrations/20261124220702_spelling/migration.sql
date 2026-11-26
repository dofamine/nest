/*
  Warnings:

  - You are about to drop the column `proffession` on the `patient_contact` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "patient_contact" DROP COLUMN "proffession",
ADD COLUMN     "profession" TEXT;
