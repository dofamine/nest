import { Component, input, output, signal } from '@angular/core';
import {
  FormControl,
  FormGroup,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InputTextModule } from 'primeng/inputtext';
import { MessageModule } from 'primeng/message';
import type { ITemplateDocumentUpload } from '../template-document.model';

interface ITemplateDocumentForm {
  file: FormControl<File | null>;
  displayName: FormControl<string>;
}

@Component({
  selector: 'app-template-document-upload',
  imports: [
    ButtonModule,
    DialogModule,
    InputTextModule,
    MessageModule,
    ReactiveFormsModule,
  ],
  templateUrl: './template-document-upload.component.html',
  styleUrl: './template-document-upload.component.css',
})
export class TemplateDocumentUploadComponent {
  // Dialog inputs and intent.
  readonly uploadingTemplateDocument = input(false);
  readonly dismissed = output<void>();
  readonly submitted = output<ITemplateDocumentUpload>();

  // File and metadata form.
  readonly form = this.createUploadForm();
  readonly fileSelectionError = signal('');

  selectTemplateDocument(input: HTMLInputElement): void {
    const file = input.files?.item(0) ?? null;
    const message = this.getFileSelectionError(file);
    this.fileSelectionError.set(message);
    this.form.controls.file.setValue(message ? null : file);
    if (message) input.value = '';
  }

  submitTemplateDocument(): void {
    if (this.uploadingTemplateDocument()) return;

    this.form.markAllAsTouched();
    const { file, displayName } = this.form.getRawValue();
    if (this.form.invalid || !file) return;

    this.submitted.emit({ file, displayName: displayName.trim() });
  }

  private getFileSelectionError(file: File | null): string {
    if (!file) return '';
    if (!/\.(doc|docx)$/i.test(file.name)) return 'Choose a DOC or DOCX file.';
    if (file.size > 50 * 1024 * 1024) return 'Choose a file up to 50 MiB.';
    return '';
  }

  private createUploadForm(): FormGroup<ITemplateDocumentForm> {
    return new FormGroup({
      file: new FormControl<File | null>(null, Validators.required),
      displayName: new FormControl('', {
        nonNullable: true,
        validators: Validators.maxLength(1024),
      }),
    });
  }
}
