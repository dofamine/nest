import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { ButtonModule } from 'primeng/button';
import { ISchool } from '../../../../../../core/models/school.model';
import { TelHrefPipe } from '../../../../../../shared/pipes/tel-href-pipe';

@Component({
  selector: 'app-school-card',
  imports: [ButtonModule, DatePipe, TelHrefPipe],
  templateUrl: './school-card.component.html',
  styleUrls: [
    './school-card.component.css',
    '../../../../../../shared/styles/school-name.css',
  ],
})
export class SchoolCardComponent {
  readonly school = input.required<ISchool>();
  readonly removable = input(false);
  readonly disabled = input(false);
  readonly editSchool = output<void>();
  readonly removed = output<void>();
}
