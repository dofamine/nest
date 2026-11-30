BEGIN;
CREATE TYPE "ETreatment_new" AS ENUM ('logo', 'tnpm', 'psycotherapia', 'tuttoraggio');
ALTER TABLE "treatment" ALTER COLUMN "treatments" TYPE "ETreatment_new"[] USING (
  array_remove(array_remove("treatments"::text[], 'npa'), 'parent_training')::"ETreatment_new"[]
);
ALTER TYPE "ETreatment" RENAME TO "ETreatment_old";
ALTER TYPE "ETreatment_new" RENAME TO "ETreatment";
DROP TYPE "public"."ETreatment_old";
COMMIT;
