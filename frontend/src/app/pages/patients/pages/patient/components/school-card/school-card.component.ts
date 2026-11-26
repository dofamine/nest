import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { ISchool } from '../../../../../../core/models/school.model';

@Component({
  selector: 'app-school-card',
  imports: [RouterLink, ButtonModule],
  templateUrl: './school-card.component.html',
  styleUrl: './school-card.component.css',
})
export class SchoolCardComponent {
  readonly school = input.required<ISchool>();
  readonly removable = input(false);
  readonly disabled = input(false);
  readonly removed = output<void>();
}
