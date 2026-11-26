import { Component, input } from '@angular/core';
import { IContactDetails } from './user-contacts.model';
import { TelHrefPipe } from '../../pipes/tel-href-pipe';
import { WhatsappNumberPipe } from '../../pipes/whatsapp-number-pipe';

@Component({
  selector: 'app-user-contacts',
  imports: [TelHrefPipe, WhatsappNumberPipe],
  templateUrl: './user-contacts.component.html',
  styleUrl: './user-contacts.component.css',
})
export class UserContactsComponent {
  // Contact details supplied by the parent.
  readonly user = input.required<IContactDetails>();
}
