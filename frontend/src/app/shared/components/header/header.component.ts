import { ButtonModule } from 'primeng/button';
import { ThemeService } from '../../../core/services/theme.service';
import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { UserService } from '../../../core/services/user.service';
import { UserMenuComponent } from '../user-menu/user-menu.component';

@Component({
  selector: 'app-header',
  imports: [RouterLink, UserMenuComponent, ButtonModule],
  templateUrl: './header.component.html',
})
export class HeaderComponent {
  constructor(
    readonly users: UserService,
    readonly theme: ThemeService,
  ) {}
}
