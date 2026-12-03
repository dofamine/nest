import {
  afterNextRender,
  Directive,
  ElementRef,
  Injector,
} from '@angular/core';

const invalidField = '.ng-invalid:not(form, fieldset), [data-invalid-field]';
const controlAncestor =
  '.ng-valid:not(form, fieldset), .ng-invalid:not(form, fieldset)';
const fieldInput =
  'input:not([type="hidden"]), textarea, select, [role="combobox"]';
const otherInput = 'button, [tabindex]:not([tabindex="-1"])';

@Directive({
  selector: 'form[appScrollToInvalid]',
  host: { '(submit)': 'scrollToInvalidField($event)' },
})
export class ScrollToInvalidDirective {
  constructor(
    private readonly formElement: ElementRef<HTMLFormElement>,
    private readonly injector: Injector,
  ) {}

  scrollToInvalidField(event: SubmitEvent): void {
    if (event.target !== this.formElement.nativeElement) return;

    afterNextRender(
      {
        earlyRead: () => this.getInvalidField(),
        write: (field) => {
          if (!field) return;

          field.focus({ preventScroll: true });
          const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)',
          ).matches;
          field.scrollIntoView({
            behavior: reducedMotion ? 'instant' : 'smooth',
            block: 'center',
          });
        },
      },
      { injector: this.injector },
    );
  }

  private getInvalidField(): HTMLElement | undefined {
    const form = this.formElement.nativeElement;
    const invalidFields = Array.from(
      form.querySelectorAll<HTMLElement>(invalidField),
    );
    for (const field of invalidFields) {
      // Ignore the internal controls of custom inputs such as the phone field.
      if (field.parentElement?.closest(controlAncestor)) continue;

      const input = this.getFieldInput(field);
      if (input) return input;
    }
    return undefined;
  }

  private getFieldInput(field: HTMLElement): HTMLElement | undefined {
    const inputs = [
      ...(field.matches(fieldInput + ', [tabindex]') ? [field] : []),
      ...Array.from(field.querySelectorAll<HTMLElement>(fieldInput)),
      ...Array.from(field.querySelectorAll<HTMLElement>(otherInput)),
    ];
    return inputs.find(
      (input) =>
        !input.matches(':disabled, [aria-disabled="true"]') &&
        input.getClientRects().length > 0,
    );
  }
}
