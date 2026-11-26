export interface ISchool {
  id: string;
  name: string;
  number: number;
  address: string;
  plesso: string;
  email: string;
  phoneNumber: string | null;
  notes: string;
  createdAt: string;
}

export interface ISchoolDetails extends ISchool {
  patients: { id: string; name: string; surname: string }[];
}

export interface ICreateSchool {
  name: string;
  number: number;
  address: string;
  plesso: string;
  email: string;
  phoneNumber: string | null;
  notes: string;
}
