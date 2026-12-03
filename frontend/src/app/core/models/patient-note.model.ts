export interface ISavePatientNote {
  header: string;
  therapyDate: string;
  content: string;
}

export interface IPatientNote extends ISavePatientNote {
  id: string;
  createdById: string | null;
  createdByName: string;
  updatedAt: string;
}

export interface IPatientNoteCursor {
  beforeDate: string;
  beforeId: string;
}

export interface IPatientNotePage {
  notes: IPatientNote[];
  nextCursor: IPatientNoteCursor | null;
}
