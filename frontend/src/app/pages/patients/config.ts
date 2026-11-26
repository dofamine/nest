import { EActivity, ETreatment } from '@prisma-shared/enums';

export const MAX_TREATMENT_GROUPS = 100;

export const TREATMENT_LABELS = {
  [ETreatment.logo]: 'Speech therapy',
  [ETreatment.npa]: 'NPA',
  [ETreatment.psycotherapia]: 'Psychotherapy',
  [ETreatment.parent_training]: 'Parent training',
  [ETreatment.none]: 'None',
} satisfies Record<ETreatment, string>;

export const ACTIVITY_LABELS = {
  [EActivity.student]: 'Student',
  [EActivity.work]: 'Working',
  [EActivity.none]: 'None',
} satisfies Record<EActivity, string>;

export const TREATMENT_OPTIONS = Object.values(ETreatment)
  .filter((value) => value !== ETreatment.none)
  .map((value) => ({ label: TREATMENT_LABELS[value], value }));

export const ACTIVITY_OPTIONS = Object.values(EActivity).map((value) => ({
  label: ACTIVITY_LABELS[value],
  value,
}));
