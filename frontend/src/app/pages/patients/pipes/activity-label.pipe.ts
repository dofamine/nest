import { Pipe, PipeTransform } from '@angular/core';
import { ACTIVITY_LABELS } from '../config';
import { EActivity } from '@prisma-shared/enums';

@Pipe({ name: 'activityLabel' })
export class ActivityLabelPipe implements PipeTransform {
  transform(value: EActivity): string {
    return ACTIVITY_LABELS[value] ?? value;
  }
}
