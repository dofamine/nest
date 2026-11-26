export interface ICreateContact {
  name: string;
  surname: string;
  birthPlace: string;
  birthday: string;
  profession: string;
  phoneNumber: string;
  email: string;
  relation: string;
  whatsappNumber: string | null;
  fiscalCode: string | null;
  notes: string | null;
}

export interface IPatientContact extends ICreateContact {
  id: string;
  createdAt: string;
}
