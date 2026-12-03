export interface ITemplateDocument {
  id: string;
  originalFileName: string;
  displayName: string | null;
  sizeBytes: number;
  createdAt: string;
  uploadedBy: { name: string; surname: string; email: string } | null;
}

export interface ITemplateDocumentUpload {
  file: File;
  displayName: string;
}
