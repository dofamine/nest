-- CreateEnum
CREATE TYPE "Role" AS ENUM ('admin', 'therapist');

-- CreateEnum
CREATE TYPE "ETreatment" AS ENUM ('logo', 'npa', 'psycotherapia', 'parent_training', 'none');

-- CreateEnum
CREATE TYPE "EActivity" AS ENUM ('student', 'work', 'none');

-- CreateEnum
CREATE TYPE "EPatientStatus" AS ENUM ('active', 'deactivated', 'pending');

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "surname" TEXT NOT NULL DEFAULT '',
    "deactivated_at" TIMESTAMP(3),
    "last_active_at" TIMESTAMP(3),
    "password" TEXT NOT NULL,
    "phone_number" TEXT,
    "whatsapp_number" TEXT,
    "profession" TEXT,
    "about_me" TEXT,
    "birthday" TIMESTAMP(3),
    "role" "Role" NOT NULL DEFAULT 'therapist',

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "sessions" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "sessions_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "invitations" (
    "id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "email" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "expires_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "invitations_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "password_reset_tokens" (
    "id" TEXT NOT NULL,
    "token_hash" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expires_at" TIMESTAMP(3) NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "password_reset_tokens_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "patient_contact" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "surname" TEXT NOT NULL,
    "phone_number" TEXT,
    "email" TEXT NOT NULL,
    "proffession" TEXT NOT NULL,
    "birth_place" TEXT NOT NULL,
    "birthday" TIMESTAMP(3) NOT NULL,
    "relation" TEXT NOT NULL,
    "notes" TEXT,
    "fiscal_code" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "patient_contact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "school" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "number" INTEGER NOT NULL,
    "email" TEXT NOT NULL,
    "notes" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "plesso" TEXT NOT NULL,
    "phone_number" TEXT,
    "whatsup_number" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "school_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Class" (
    "class" TEXT NOT NULL,
    "section" TEXT,
    "date" TIMESTAMP(3) NOT NULL,
    "patientId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "Treatment" (
    "types" "ETreatment"[],
    "frequency" TEXT NOT NULL,
    "patientId" TEXT NOT NULL
);

-- CreateTable
CREATE TABLE "patient" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "surname" TEXT NOT NULL,
    "birthday" TIMESTAMP(3) NOT NULL,
    "birth_place" TEXT NOT NULL,
    "resident_address" TEXT NOT NULL,
    "living_address" TEXT NOT NULL,
    "fiscal_code" TEXT NOT NULL,
    "email" TEXT,
    "notes" TEXT,
    "phone_number" TEXT,
    "whatsup_number" TEXT,
    "status" "EPatientStatus" NOT NULL DEFAULT 'pending',
    "diagnosis" TEXT,
    "treatment_notes" TEXT,
    "activity" "EActivity" NOT NULL DEFAULT 'none',
    "schoolId" TEXT,
    "profession" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "userId" TEXT NOT NULL,

    CONSTRAINT "patient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "_PatientToPatientContact" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL,

    CONSTRAINT "_PatientToPatientContact_AB_pkey" PRIMARY KEY ("A","B")
);

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE UNIQUE INDEX "sessions_token_key" ON "sessions"("token");

-- CreateIndex
CREATE INDEX "sessions_expires_at_idx" ON "sessions"("expires_at");

-- CreateIndex
CREATE UNIQUE INDEX "invitations_email_key" ON "invitations"("email");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_token_hash_key" ON "password_reset_tokens"("token_hash");

-- CreateIndex
CREATE UNIQUE INDEX "password_reset_tokens_userId_key" ON "password_reset_tokens"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "patient_contact_email_key" ON "patient_contact"("email");

-- CreateIndex
CREATE UNIQUE INDEX "patient_contact_fiscal_code_key" ON "patient_contact"("fiscal_code");

-- CreateIndex
CREATE UNIQUE INDEX "Class_class_date_patientId_key" ON "Class"("class", "date", "patientId");

-- CreateIndex
CREATE UNIQUE INDEX "Treatment_types_frequency_patientId_key" ON "Treatment"("types", "frequency", "patientId");

-- CreateIndex
CREATE UNIQUE INDEX "patient_fiscal_code_key" ON "patient"("fiscal_code");

-- CreateIndex
CREATE INDEX "_PatientToPatientContact_B_index" ON "_PatientToPatientContact"("B");

-- AddForeignKey
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "invitations" ADD CONSTRAINT "invitations_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "password_reset_tokens" ADD CONSTRAINT "password_reset_tokens_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Class" ADD CONSTRAINT "Class_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Treatment" ADD CONSTRAINT "Treatment_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient" ADD CONSTRAINT "patient_schoolId_fkey" FOREIGN KEY ("schoolId") REFERENCES "school"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient" ADD CONSTRAINT "patient_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PatientToPatientContact" ADD CONSTRAINT "_PatientToPatientContact_A_fkey" FOREIGN KEY ("A") REFERENCES "patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_PatientToPatientContact" ADD CONSTRAINT "_PatientToPatientContact_B_fkey" FOREIGN KEY ("B") REFERENCES "patient_contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;
