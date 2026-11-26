import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { ISchoolDetails } from '../models/school.model';
import { SchoolService } from '../services/school.service';
import { NotificationService } from '../services/notification.service';
import { errorMessage } from '../utils/error-message';

export const schoolResolver: ResolveFn<ISchoolDetails> = async (route) => {
  const schools = inject(SchoolService);
  const notifications = inject(NotificationService);
  const router = inject(Router);
  try {
    return await schools.getSchool(route.paramMap.get('id')!);
  } catch (error) {
    notifications.error(errorMessage(error));
    return new RedirectCommand(router.createUrlTree(['/schools']));
  }
};
