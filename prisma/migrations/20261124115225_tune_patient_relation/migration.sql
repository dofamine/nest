/*
  Warnings:

  - You are about to drop the `_PatientToPatientContact` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `patientId` to the `patient_contact` table without a default value. This is not possible if the table is not empty.

*/
-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'coordinator';

-- DropForeignKey
ALTER TABLE "_PatientToPatientContact" DROP CONSTRAINT "_PatientToPatientContact_A_fkey";

-- DropForeignKey
ALTER TABLE "_PatientToPatientContact" DROP CONSTRAINT "_PatientToPatientContact_B_fkey";

-- AlterTable
ALTER TABLE "patient_contact" ADD COLUMN     "patientId" TEXT NOT NULL;

-- DropTable
DROP TABLE "_PatientToPatientContact";

-- AddForeignKey
ALTER TABLE "patient_contact" ADD CONSTRAINT "patient_contact_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
