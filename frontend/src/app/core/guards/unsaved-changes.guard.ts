import { CanDeactivateFn } from '@angular/router';

export interface IUnsavedChangesPage {
  canLeave(): boolean | Promise<boolean>;
}

export const unsavedChangesGuard: CanDeactivateFn<IUnsavedChangesPage> = (
  component,
) => component.canLeave();
