import type { Patient, Prisma } from '../../../generated/prisma/client.js';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import { patientQuery } from '../patient-query.js';
import { UpdatePatientDto } from './update-patient.dto.js';
import { CreatePatientDto } from './create-patient.dto.js';

const personalInfoSelect = {
  name: true,
  surname: true,
  birthday: true,
  birthPlace: true,
  residentPlace: true,
  residentAddress: true,
  livingAddress: true,
  fiscalCode: true,
  email: true,
  notes: true,
  phoneNumber: true,
  whatsappNumber: true,
  createdAt: true,
  updatedAt: true,
  status: true,
  createdBy: {
    select: {
      id: true,
      email: true,
      name: true,
      surname: true,
      birthday: true,
    },
  },
} satisfies Prisma.PatientSelect;

const previewSelect = {
  createdBy: { select: { name: true, surname: true, email: true } },
  id: true,
  name: true,
  surname: true,
  fiscalCode: true,
  birthday: true,
  status: true,
  createdAt: true,
} satisfies Prisma.PatientSelect;

type PatientPreview = Prisma.PatientGetPayload<{
  select: typeof previewSelect;
}>;
type PatientPersonalInfo = Prisma.PatientGetPayload<{
  select: typeof personalInfoSelect;
}>;

@Injectable()
export class PatientService {
  constructor(private readonly prismaService: PrismaService) {}

  createPatient(
    { birthday, ...data }: CreatePatientDto,
    userId: string,
  ): Promise<Patient> {
    return patientQuery(
      this.prismaService.patient.create({
        data: { ...data, userId, birthday: new Date(birthday) },
      }),
      'Patient',
      'Fiscal code is already in use',
    );
  }

  async getPatientsPreview(): Promise<PatientPreview[]> {
    return this.prismaService.patient.findMany({
      select: previewSelect,
    });
  }

  getPatientPersonalInfo(id: string): Promise<PatientPersonalInfo> {
    return patientQuery(
      this.prismaService.patient.findUniqueOrThrow({
        where: { id },
        select: personalInfoSelect,
      }),
      'Patient',
    );
  }

  updatePatient(
    id: string,
    { birthday, ...data }: UpdatePatientDto,
  ): Promise<PatientPersonalInfo> {
    return patientQuery(
      this.prismaService.patient.update({
        where: { id },
        data: { ...data, birthday: birthday && new Date(birthday) },
        select: personalInfoSelect,
      }),
      'Patient',
      'Fiscal code is already in use',
    );
  }

  async removePatient(id: string): Promise<void> {
    await patientQuery(
      this.prismaService.patient.delete({ where: { id } }),
      'Patient',
    );
  }
}
