import { Pipe, PipeTransform } from '@angular/core';
import { ETreatment } from '@prisma-shared/enums';
import { TREATMENT_LABELS } from '../config';

@Pipe({ name: 'treatmentLabel' })
export class TreatmentLabelPipe implements PipeTransform {
  transform(treatments: ETreatment[]): string {
    return treatments
      .map((treatment) => TREATMENT_LABELS[treatment])
      .join(', ');
  }
}
