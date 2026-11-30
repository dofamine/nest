import type { IUnsavedChangesPage } from '../../../../../../core/guards/unsaved-changes.guard';
import {
  Component,
  DestroyRef,
  OnInit,
  signal,
  viewChild,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import {
  ICreateContact,
  IPatientContact,
} from '../../../../../../core/models/contact.model';
import { PatientContactsService } from '../../../../../../core/services/patient-contacts.service';
import { NotificationService } from '../../../../../../core/services/notification.service';
import { errorMessage } from '../../../../../../core/utils/error-message';
import { UnsavedChangesService } from '../../../../../../core/services/unsaved-changes.service';
import { UnsavedChangesDirective } from '../../../../../../shared/directives/unsaved-changes.directive';
import { ContactCardComponent } from '../../components/contact-card/contact-card.component';
import { ContactCreateDialogComponent } from '../../components/contact-create-dialog/contact-create-dialog.component';
import { patientId } from '../../../../resolvers/patient-tab.resolvers';

@Component({
  selector: 'app-patient-contacts',
  providers: [UnsavedChangesService],
  imports: [
    ButtonModule,
    ContactCardComponent,
    ContactCreateDialogComponent,
    UnsavedChangesDirective,
  ],
  templateUrl: './patient-contacts.component.html',
  styleUrls: ['../patient-tab.css', './patient-contacts.component.css'],
})
export class PatientContactsComponent implements OnInit, IUnsavedChangesPage {
  // Contact list and request state.
  readonly contacts = signal<IPatientContact[]>([]);
  readonly saving = signal(false);

  // Contact dialog state.
  readonly showAddContactModal = signal(false);
  readonly dialog = viewChild(ContactCreateDialogComponent);

  constructor(
    private readonly route: ActivatedRoute,
    private readonly api: PatientContactsService,
    private readonly destroyRef: DestroyRef,
    private readonly unsavedChanges: UnsavedChangesService,
    private readonly notifications: NotificationService,
  ) {}

  get hasUnsavedChanges(): boolean {
    return !!this.dialog()?.form.dirty;
  }

  ngOnInit(): void {
    this.route.data
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((data) => {
        this.showAddContactModal.set(false);
        this.contacts.set(data['contacts'] as IPatientContact[]);
      });
  }

  async addContact(payload: ICreateContact): Promise<void> {
    const id = patientId(this.route.snapshot);
    const saved = await this.saveContacts(
      () => this.api.create(id, payload),
      'Contact added.',
    );
    if (saved) this.showAddContactModal.set(false);
  }

  async removeContact(contactId: string): Promise<void> {
    const id = patientId(this.route.snapshot);
    await this.saveContacts(
      () => this.api.remove(id, contactId),
      'Contact removed.',
    );
  }

  canLeave(): boolean | Promise<boolean> {
    return this.unsavedChanges.canLeave(this.hasUnsavedChanges, this.saving());
  }

  private async saveContacts(
    request: () => Promise<IPatientContact[]>,
    message: string,
  ): Promise<boolean> {
    if (this.saving()) return false;

    this.saving.set(true);
    try {
      this.contacts.set(await request());
      this.notifications.success(message);
      return true;
    } catch (error) {
      this.notifications.error(errorMessage(error));
      return false;
    } finally {
      this.saving.set(false);
    }
  }
}
