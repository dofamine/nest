export type TPatientAction = 'activate' | 'deactivate' | 'deletePatient';

export const PATIENT_ACTIONS = {
  activate: {
    label: 'Activate', title: 'Activate patient', icon: 'pi pi-check',
    message: 'Mark this patient as active?',
  },
  deactivate: {
    label: 'Deactivate', title: 'Deactivate patient', icon: 'pi pi-ban',
    message: 'Mark this patient as deactivated?',
  },
  deletePatient: {
    label: 'Delete patient', title: 'Delete patient', icon: 'pi pi-trash',
    message: 'Permanently delete this patient and their record? This cannot be undone.',
  },
} satisfies Record<TPatientAction, { label: string; title: string; icon: string; message: string }>;
