import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'telHref',
})
export class TelHrefPipe implements PipeTransform {
  private readonly link: string = 'tel:+';

  transform(value: string): string {
    return this.link + value.replace(/^\d/, '');
  }
}
