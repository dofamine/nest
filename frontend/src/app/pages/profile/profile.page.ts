import { DatePipe } from '@angular/common';
import { Component, HostListener, OnInit, signal } from '@angular/core';
import {
  FormGroup,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  Validators,
} from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { DialogModule } from 'primeng/dialog';
import { InplaceModule } from 'primeng/inplace';
import { InputTextModule } from 'primeng/inputtext';
import { InputMaskModule } from 'primeng/inputmask';
import { TextareaModule } from 'primeng/textarea';
import { IUserProfile } from '../../core/models/profile.model';
import { IUnsavedChangesPage } from '../../core/guards/unsaved-changes.guard';
import { NotificationService } from '../../core/services/notification.service';
import { UserService } from '../../core/services/user.service';
import { errorMessage } from '../../core/utils/error-message';
import { PROFILE_FIELDS } from './config';
import { IProfileForm } from './profile.model';
import { FieldErrorPipe } from './field-error.pipe';
import { birthdayValidator } from './birthday.validator';
import { PhoneInputComponent } from '../../shared/components/phone-input/phone-input.component';
import { WhatsappNumberPipe } from '../../shared/pipes/whatsapp-number-pipe';
import { TelHrefPipe } from '../../shared/pipes/tel-href-pipe';

@Component({
  selector: 'app-profile-page',
  imports: [
    DatePipe,
    FieldErrorPipe,
    ReactiveFormsModule,
    ButtonModule,
    DialogModule,
    InplaceModule,
    InputTextModule,
    InputMaskModule,
    TextareaModule,
    PhoneInputComponent,
    WhatsappNumberPipe,
    TelHrefPipe,
  ],
  templateUrl: './profile.page.html',
  styleUrl: './profile.page.css',
})
export class ProfilePage implements OnInit, IUnsavedChangesPage {
  // Profile data and editing state.
  readonly profile = signal<IUserProfile | null>(null);
  readonly saving = signal(false);
  readonly fields = PROFILE_FIELDS;
  readonly form: FormGroup<IProfileForm>;

  // Pending navigation confirmation.
  readonly showDiscardDialog = signal(false);
  private pendingNavigation: Promise<boolean> | null = null;
  private resolveNavigation: ((leave: boolean) => void) | null = null;

  constructor(
    private readonly users: UserService,
    private readonly notifications: NotificationService,
    private readonly formBuilder: NonNullableFormBuilder,
    private readonly route: ActivatedRoute,
  ) {
    this.form = this.initializeProfileForm();
  }

  ngOnInit(): void {
    this.setProfile(this.route.snapshot.data['profile'] as IUserProfile);
  }

  async saveChanges(): Promise<void> {
    if (this.saving() || !this.form.dirty || this.form.invalid) return;

    const profile = this.profile();
    if (!profile) return;
    this.saving.set(true);
    this.form.disable({ emitEvent: false });

    try {
      const updated = await this.users.updateProfile(
        profile.id,
        this.form.getRawValue(),
      );
      this.setProfile(updated);
      this.notifications.success('Profile data has been saved!');
    } catch (error) {
      this.notifications.error(errorMessage(error));
    } finally {
      this.form.enable({ emitEvent: false });
      this.saving.set(false);
    }
  }

  resetField(field: keyof IProfileForm): void {
    if (this.saving()) return;
    const value = this.profile()?.[field] ?? '';
    this.form.controls[field].reset(
      field === 'birthday' ? value.slice(0, 10) : value,
    );
  }

  canLeave(): boolean | Promise<boolean> {
    if (this.saving()) return false;
    if (!this.form.dirty) return true;
    if (this.pendingNavigation) return this.pendingNavigation;
    this.pendingNavigation = new Promise<boolean>((resolve) => {
      this.resolveNavigation = resolve;
    });
    this.showDiscardDialog.set(true);
    return this.pendingNavigation;
  }

  confirmNavigation(leave: boolean): void {
    this.showDiscardDialog.set(false);
    this.resolveNavigation?.(leave);
    this.resolveNavigation = null;
    this.pendingNavigation = null;
  }

  @HostListener('window:beforeunload', ['$event'])
  preventUnsavedExit(event: BeforeUnloadEvent): void {
    if (!this.form.dirty) return;
    event.preventDefault();
    return;
  }

  private setProfile(profile: IUserProfile): void {
    this.profile.set(profile);
    this.form.reset({
      name: profile.name ?? '',
      surname: profile.surname ?? '',
      phoneNumber: profile.phoneNumber ?? '',
      whatsappNumber: profile.whatsappNumber ?? '',
      birthday: profile.birthday?.slice(0, 10) ?? '',
      profession: profile.profession ?? '',
      aboutMe: profile.aboutMe ?? '',
    });
  }

  private initializeProfileForm(): FormGroup<IProfileForm> {
    return this.formBuilder.group({
      name: ['', [Validators.maxLength(100), Validators.pattern(/^\D*$/)]],
      surname: ['', [Validators.maxLength(100), Validators.pattern(/^\D*$/)]],
      phoneNumber: ['', [Validators.minLength(10)]],
      whatsappNumber: ['', [Validators.minLength(10)]],
      birthday: ['', birthdayValidator],
      profession: ['', Validators.maxLength(150)],
      aboutMe: ['', Validators.maxLength(2000)],
    });
  }
}
