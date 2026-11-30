-- CreateTable
CREATE TABLE "patient_file" (
    "id" TEXT NOT NULL,
    "object_key" TEXT NOT NULL,
    "object_version_id" TEXT,
    "original_file_name" TEXT NOT NULL,
    "content_type" TEXT NOT NULL,
    "size_bytes" BIGINT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "patientId" TEXT NOT NULL,
    "uploaded_by_id" TEXT,

    CONSTRAINT "patient_file_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "patient_file_object_key_key" ON "patient_file"("object_key");

-- CreateIndex
CREATE INDEX "patient_file_patientId_created_at_idx" ON "patient_file"("patientId", "created_at");

-- CreateIndex
CREATE INDEX "patient_file_uploaded_by_id_idx" ON "patient_file"("uploaded_by_id");

-- AddForeignKey
ALTER TABLE "patient_file" ADD CONSTRAINT "patient_file_patientId_fkey" FOREIGN KEY ("patientId") REFERENCES "patient"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "patient_file" ADD CONSTRAINT "patient_file_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

