import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-table-load-error',
  imports: [ButtonModule],
  template: `
    <div role="alert">{{ message() }}</div>
    <p-button label="Retry" [text]="true" (onClick)="retry.emit()" />
  `,
  styles: `
    :host {
      display: grid;
      justify-items: center;
      gap: 0.5rem;
    }
  `,
})
export class TableLoadErrorComponent {
  // Error display and retry intent.
  readonly message = input.required<string>();
  readonly retry = output<void>();
}
