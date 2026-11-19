import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'whatsappNumber',
})
export class WhatsappNumberPipe implements PipeTransform {
  private readonly url: string = 'https://wa.me/';

  transform(value: string): string {
    return this.url + value.replace(/\D/g, '');
  }
}
