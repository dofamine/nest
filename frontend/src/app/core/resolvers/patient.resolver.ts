import { inject } from '@angular/core';
import { RedirectCommand, ResolveFn, Router } from '@angular/router';
import { PatientModel } from '../models/patient.model';
import { PatientService } from '../services/patient.service';
import { NotificationService } from '../services/notification.service';
import { errorMessage } from '../utils/error-message';

export const patientResolver: ResolveFn<PatientModel | null> = async (
  route,
): Promise<PatientModel | null | RedirectCommand> => {
  if (route.routeConfig?.path === 'new') return null;

  const patientService = inject(PatientService);
  const router = inject(Router);
  const notificationService = inject(NotificationService);

  try {
    return await patientService.getPatient(route.paramMap.get('id')!);
  } catch (error) {
    notificationService.error(errorMessage(error));
    return new RedirectCommand(router.createUrlTree(['/patients']));
  }
};
