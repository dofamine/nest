import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-patient-tab-save',
  imports: [ButtonModule],
  template: `
    <p-button
      (onClick)="save.emit()"
      [disabled]="disabled()"
      [label]="label()"
      [loading]="saving()"
      icon="pi pi-save"
      type="button"
    />
  `,
  styles: `
    :host {
      display: flex;
      justify-content: flex-end;
      margin-block: calc(32px + 1.125rem) -1.125rem;
    }
  `,
})
export class PatientTabSaveComponent {
  readonly label = input('Save changes');
  readonly saving = input.required<boolean>();
  readonly disabled = input.required<boolean>();
  readonly save = output<void>();
}
