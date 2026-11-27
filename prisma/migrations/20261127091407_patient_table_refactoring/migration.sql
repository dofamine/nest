BEGIN;

-- Keep patient fields and their dependent rows consistent throughout the backfill.
LOCK TABLE "patient", "class", "treatment", "patient_contact" IN ACCESS EXCLUSIVE MODE;

CREATE TABLE "patient_activity" (
    "id" TEXT PRIMARY KEY,
    "activity" "EActivity" NOT NULL DEFAULT 'none',
    "schoolId" TEXT REFERENCES "school"("id") ON DELETE SET NULL ON UPDATE CASCADE,
    "profession" TEXT,
    "patientId" TEXT NOT NULL REFERENCES "patient"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "patient_activity_patientId_key" ON "patient_activity"("patientId");

CREATE TABLE "patient_care" (
    "id" TEXT PRIMARY KEY,
    "diagnosis" TEXT,
    "diagnosis_date" DATE,
    "treatment_notes" TEXT,
    "patientId" TEXT NOT NULL REFERENCES "patient"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
CREATE UNIQUE INDEX "patient_care_patientId_key" ON "patient_care"("patientId");

-- Reuse the patient ID as the initial ID in each one-to-one table. This
-- preserves the existing class and treatment link values when renaming them.
INSERT INTO "patient_activity" ("id", "patientId", "activity", "schoolId", "profession")
SELECT "id", "id", "activity", "schoolId", "profession" FROM "patient";

INSERT INTO "patient_care" ("id", "patientId", "diagnosis", "diagnosis_date", "treatment_notes")
SELECT "id", "id", "diagnosis", "diagnosis_date", "treatment_notes"
FROM "patient" p
WHERE "diagnosis" IS NOT NULL OR "diagnosis_date" IS NOT NULL OR "treatment_notes" IS NOT NULL
   OR EXISTS (SELECT 1 FROM "treatment" t WHERE t."patientId" = p."id");

ALTER TABLE "class" RENAME TO "class_info";
ALTER TABLE "class_info" DROP CONSTRAINT "class_patientId_fkey", DROP CONSTRAINT "class_pkey";
ALTER TABLE "class_info" RENAME COLUMN "patientId" TO "patientActivityId";
CREATE UNIQUE INDEX "class_info_patientActivityId_key" ON "class_info"("patientActivityId");
ALTER TABLE "class_info" ADD CONSTRAINT "class_info_patientActivityId_fkey"
    FOREIGN KEY ("patientActivityId") REFERENCES "patient_activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

DROP INDEX "treatment_types_frequency_patientId_key";
ALTER TABLE "treatment" DROP CONSTRAINT "treatment_patientId_fkey";
ALTER TABLE "treatment" RENAME COLUMN "patientId" TO "patientCareId";
ALTER TABLE "treatment" RENAME COLUMN "types" TO "treatments";
ALTER TABLE "treatment" ALTER COLUMN "patientCareId" DROP NOT NULL,
    ADD CONSTRAINT "treatment_patientCareId_fkey" FOREIGN KEY ("patientCareId")
        REFERENCES "patient_care"("id") ON DELETE CASCADE ON UPDATE CASCADE,
    ADD COLUMN "id" TEXT DEFAULT gen_random_uuid()::text PRIMARY KEY;
ALTER TABLE "treatment" ALTER COLUMN "id" DROP DEFAULT;

-- Keep the row and its frequency even when 'none' was its only entry.
ALTER TYPE "ETreatment" RENAME TO "ETreatment_old";
CREATE TYPE "ETreatment" AS ENUM ('logo', 'npa', 'psycotherapia', 'parent_training');
ALTER TABLE "treatment" ALTER COLUMN "treatments" TYPE "ETreatment"[]
    USING array_remove("treatments", 'none'::"ETreatment_old")::text[]::"ETreatment"[];
DROP TYPE "ETreatment_old";

ALTER TABLE "patient" DROP COLUMN "activity", DROP COLUMN "schoolId", DROP COLUMN "profession",
    DROP COLUMN "diagnosis", DROP COLUMN "diagnosis_date", DROP COLUMN "treatment_notes";

ALTER TABLE "patient_contact" DROP CONSTRAINT "patient_contact_patientId_fkey",
    ADD CONSTRAINT "patient_contact_patientId_fkey" FOREIGN KEY ("patientId")
        REFERENCES "patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;
DROP INDEX "patient_contact_email_key", "patient_contact_fiscal_code_key";

COMMIT;
