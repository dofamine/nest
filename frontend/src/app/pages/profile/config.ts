import { IProfileField } from './profile.model';

export const PROFILE_FIELDS: IProfileField[] = [
  { key: 'name', label: 'Name', type: 'text', maxLength: 100 },
  { key: 'surname', label: 'Surname', type: 'text', maxLength: 100 },
  { key: 'phoneNumber', label: 'Phone number', type: 'tel', maxLength: 16 },
  {
    key: 'whatsappNumber',
    label: 'WhatsApp number',
    type: 'tel',
    maxLength: 16,
  },
  { key: 'birthday', label: 'Birthday', type: 'birthday', maxLength: 10 },
  { key: 'profession', label: 'Profession', type: 'text', maxLength: 150 },
  { key: 'aboutMe', label: 'About me', type: 'textarea', maxLength: 2000 },
];
