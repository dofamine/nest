export const SCHOOL_TEXT_FIELDS = {
  name: {
    key: 'name',
    label: 'School name',
    required: true,
    type: 'text',
    autocomplete: 'organization',
    maxLength: 200,
  },
  plesso: {
    key: 'plesso',
    label: 'Plesso',
    required: true,
    type: 'text',
    autocomplete: 'off',
    maxLength: 200,
  },
  address: {
    key: 'address',
    label: 'Address',
    required: true,
    type: 'text',
    autocomplete: 'street-address',
    maxLength: 500,
  },
  email: {
    key: 'email',
    label: 'Email',
    required: false,
    type: 'email',
    autocomplete: 'email',
    maxLength: 254,
  },
} as const;
