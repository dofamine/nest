/*
  Warnings:

  - You are about to drop the `Class` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `Treatment` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "Class" DROP CONSTRAINT "Class_patientId_fkey";

-- DropForeignKey
ALTER TABLE "Treatment" DROP CONSTRAINT "Treatment_patientId_fkey";

-- AlterTable
ALTER TABLE "school" ALTER COLUMN "notes" DROP NOT NULL;

-- DropTable
DROP TABLE "Class";

-- DropTable
DROP TABLE "Treatment";

-- CreateTable
CREATE TABLE "class" (
    "class" TEXT NOT NULL,
    "section" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "patientId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "treatment" (
    "types" "ETreatment"[],
    "frequency" TEXT NOT NULL,
    "patientId" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "class_class_date_patientId_key" ON "class"("class", "date", "patientId");

-- CreateIndex
CREATE UNIQUE INDEX "treatment_types_frequency_patientId_key" ON "treatment"("types", "frequency", "patientId");

-- AddForeignKey
ALTER TABLE "class" ADD CONSTRAINT "class_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "treatment" ADD CONSTRAINT "treatment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
