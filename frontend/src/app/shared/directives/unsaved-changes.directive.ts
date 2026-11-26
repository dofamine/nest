import { Directive, HostListener, input } from '@angular/core';

@Directive({ selector: '[appUnsavedChanges]' })
export class UnsavedChangesDirective {
  // Whether closing or reloading the page would discard work.
  readonly dirty = input.required<boolean>({ alias: 'appUnsavedChanges' });

  @HostListener('window:beforeunload', ['$event'])
  preventUnsavedExit(event: BeforeUnloadEvent): void {
    if (this.dirty()) event.preventDefault();
  }
}
