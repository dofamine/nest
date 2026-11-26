BEGIN;

LOCK TABLE "class" IN ACCESS EXCLUSIVE MODE;

-- Keep the same class the patient form displayed before the one-to-one migration.
WITH ranked AS (
    SELECT "patientId", "date", "class",
           row_number() OVER (PARTITION BY "patientId" ORDER BY "date" DESC, "class" ASC) AS position
    FROM "class"
)
DELETE FROM "class" AS older
USING ranked
WHERE ranked.position > 1
  AND older."patientId" = ranked."patientId"
  AND older."date" = ranked."date"
  AND older."class" = ranked."class";

ALTER TABLE "class" ADD CONSTRAINT "class_pkey" PRIMARY KEY ("patientId");
DROP INDEX "class_class_date_patientId_key";

COMMIT;
