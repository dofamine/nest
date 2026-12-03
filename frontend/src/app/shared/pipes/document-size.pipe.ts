import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'documentSize' })
export class DocumentSizePipe implements PipeTransform {
  private readonly format = new Intl.NumberFormat('it-IT', { minimumFractionDigits: 1, maximumFractionDigits: 1 });

  transform(bytes: number): string {
    if (bytes > 0 && bytes < 50000) return '<0,1mb';

    return this.format.format(bytes / 1000000) + 'mb';
  }
}
