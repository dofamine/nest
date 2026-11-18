import { IUser } from './user.model';

export interface IProfileData {
  name: string;
  surname: string;
  profession: string;
  aboutMe: string;
  phoneNumber: string;
  birthday: string | null;
}

export interface IUserProfile extends IUser, IProfileData {}
