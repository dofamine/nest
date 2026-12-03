import { FormControl } from '@angular/forms';
import { ICreateContact } from '../../../../../../core/models/contact.model';

export type TContactForm = { [K in keyof ICreateContact]: FormControl<string> };
