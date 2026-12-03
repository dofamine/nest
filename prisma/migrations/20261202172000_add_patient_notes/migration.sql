-- CreateTable
CREATE TABLE "patient_note" (
    "id" TEXT NOT NULL,
    "header" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "therapy_date" DATE NOT NULL,
    "updated_at" TIMESTAMP(3) NOT NULL,
    "created_by_name" TEXT NOT NULL,
    "created_by_id" TEXT,
    "patient_id" TEXT NOT NULL,

    CONSTRAINT "patient_note_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "patient_note_patient_id_therapy_date_id_idx" ON "patient_note"("patient_id", "therapy_date" DESC, "id" DESC);

-- CreateIndex
CREATE INDEX "patient_note_created_by_id_idx" ON "patient_note"("created_by_id");

-- AddForeignKey
ALTER TABLE "patient_note" ADD CONSTRAINT "patient_note_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_note" ADD CONSTRAINT "patient_note_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "patient"("id") ON DELETE CASCADE ON UPDATE CASCADE;
