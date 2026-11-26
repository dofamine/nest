import { Component, input, linkedSignal, model } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { FormControl } from '@angular/forms';
import {
  ICreateContact,
  IPatientContact,
} from '../../../../../../core/models/contact.model';
import { PatientService } from '../../../../../../core/services/patient.service';
import { NotificationService } from '../../../../../../core/services/notification.service';
import { errorMessage } from '../../../../../../core/utils/error-message';
import { ContactCardComponent } from '../../components/contact-card/contact-card.component';
import { ContactCreateDialogComponent } from '../../components/contact-create-dialog/contact-create-dialog.component';

@Component({
  selector: 'app-patient-contacts',
  imports: [ButtonModule, ContactCardComponent, ContactCreateDialogComponent],
  templateUrl: './patient-contacts.component.html',
  styleUrls: ['../patient-tab.css', './patient-contacts.component.css'],
})
export class PatientContactsComponent {
  // Saved patient and pending contact request.
  readonly patientId = input.required<string | undefined>();
  readonly contacts = input.required<FormControl<IPatientContact[]>>();
  readonly saving = input(false);
  readonly busy = model(false);

  // Current contact list and dialog state.
  readonly showAddContactModal = linkedSignal({
    source: () => this.patientId(),
    computation: () => false,
  });

  constructor(
    private readonly patients: PatientService,
    private readonly notifications: NotificationService,
  ) {}

  async createContact(payload: ICreateContact): Promise<void> {
    const id = this.patientId();
    if (!id || this.busy() || this.saving()) return;
    this.busy.set(true);

    try {
      const contacts = await this.patients.createContact(id, payload);
      if (this.patientId() !== id) return;
      this.contacts().setValue(contacts);
      this.showAddContactModal.set(false);
      this.notifications.success('Contact added.');
    } catch (error) {
      this.notifications.error(errorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }

  async removeContact(contactId: string): Promise<void> {
    const id = this.patientId();
    if (!id || !contactId || this.busy() || this.saving()) return;
    this.busy.set(true);

    try {
      const contacts = await this.patients.removeContact(id, contactId);
      this.contacts().setValue(contacts);
      this.notifications.success('Contact removed.');
    } catch (error) {
      this.notifications.error(errorMessage(error));
    } finally {
      this.busy.set(false);
    }
  }
}
