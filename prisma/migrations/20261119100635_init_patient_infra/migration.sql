-- CreateEnum
CREATE TYPE "ETreatment" AS ENUM ('logo', 'npa', 'psycotherapia', 'parent_training', 'none');

-- CreateEnum
CREATE TYPE "EActivity" AS ENUM ('student', 'work', 'pupil', 'none');

-- AlterTable
ALTER TABLE "users" ALTER COLUMN "profession" DROP NOT NULL,
ALTER COLUMN "profession" DROP DEFAULT,
ALTER COLUMN "phone_number" DROP NOT NULL,
ALTER COLUMN "phone_number" DROP DEFAULT,
ALTER COLUMN "about_me" DROP NOT NULL,
ALTER COLUMN "about_me" DROP DEFAULT,
ALTER COLUMN "birthday" SET DATA TYPE TIMESTAMP(3);

-- CreateTable
CREATE TABLE "PatientContact" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "surname" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "patientId" TEXT,

    CONSTRAINT "PatientContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "School" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "email" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "School_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Patient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "surname" TEXT NOT NULL,
    "birthday" TIMESTAMP(3),
    "address" TEXT NOT NULL,
    "fiscal_code" TEXT NOT NULL,
    "email" TEXT,
    "diagnose" TEXT NOT NULL,
    "treatment" "ETreatment" NOT NULL DEFAULT 'none',
    "class" TEXT,
    "activity" "EActivity" NOT NULL DEFAULT 'none',
    "proffesion" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "schoolId" TEXT,

    CONSTRAINT "Patient_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "PatientContact" ADD CONSTRAINT "PatientContact_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "Patient"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Patient" ADD CONSTRAINT "Patient_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "School"("id") ON DELETE SET NULL ON UPDATE CASCADE;
