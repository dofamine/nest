-- CreateTable
CREATE TABLE "template_document" (
    "id" UUID NOT NULL,
    "original_file_name" TEXT NOT NULL,
    "display_name" TEXT,
    "content_type" TEXT NOT NULL,
    "size_bytes" INTEGER NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "uploaded_by_id" TEXT,

    CONSTRAINT "template_document_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "template_document_uploaded_by_id_idx" ON "template_document"("uploaded_by_id");

-- AddForeignKey
ALTER TABLE "template_document" ADD CONSTRAINT "template_document_uploaded_by_id_fkey" FOREIGN KEY ("uploaded_by_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;
