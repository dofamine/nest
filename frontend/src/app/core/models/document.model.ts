export interface IDocument {
  resourceUrl: string;
  createdBy: string | null;
  creatorEmail: string | null;
  originalFileName: string;
  sizeBytes: number;
  createdAt: string;
  updatedAt: string;
  scheduledDeletionAt: string | null;
}

export interface IDocumentVersion {
  id: number;
  name: string;
  action: 'upload' | 'replace' | 'rename' | 'scheduleDeletion' | 'restore' | 'delete';
  actorName: string | null;
  createdAt: string;
}
