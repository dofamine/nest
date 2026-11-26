import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { IPatientContact } from '../../../../../../core/models/contact.model';

@Component({
  selector: 'app-contact-card',
  imports: [DatePipe, ButtonModule],
  templateUrl: './contact-card.component.html',
  styleUrl: './contact-card.component.css',
})
export class ContactCardComponent {
  readonly contact = input.required<IPatientContact>();
  readonly removable = input(false);
  readonly disabled = input(false);
  readonly removed = output<void>();
}
