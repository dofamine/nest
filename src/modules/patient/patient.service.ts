import { CreatePatientContactDto } from './dto/create-patient-contact.dto.js';
import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../../core/configs/prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { EActivity } from '../../generated/prisma/enums.js';
import { UpdatePatientDto } from './dto/update-patient.dto.js';
import { CreatePatientDto } from './dto/create-patient.dto.js';
import { PatientClassDto } from './dto/patient-class.dto.js';

const PATIENT_DETAILS_INCLUDE = {
  contacts: {
    select: {
      birthPlace: true,
      birthday: true,
      email: true,
      fiscalCode: true,
      name: true,
      surname: true,
      phoneNumber: true,
      notes: true,
      profession: true,
      relation: true,
      whatsappNumber: true,
      createdAt: true,
      id: true,
    },
  },
  class: { select: { section: true, class: true, date: true } },
  treatments: { select: { frequency: true, types: true } },
  createdBy: { select: { id: true, name: true, surname: true, email: true } },
};

@Injectable()
export class PatientService {
  constructor(private readonly prismaService: PrismaService) {}

  async createPatient(payload: CreatePatientDto, userId: string) {
    const {
      birthday,
      diagnosisDate,
      treatments,
      class: classInfo,
      ...data
    } = payload;

    this.validateStudent(payload.activity, payload.schoolId, classInfo);

    try {
      return await this.prismaService.patient.create({
        data: {
          ...data,
          userId,
          birthday: birthday ? new Date(birthday) : new Date(),
          diagnosisDate: diagnosisDate ? new Date(diagnosisDate) : null,
          treatments: treatments ? { create: treatments } : undefined,
          class: classInfo
            ? { create: this.getClassData(classInfo) }
            : undefined,
        },
        include: PATIENT_DETAILS_INCLUDE,
      });
    } catch (error) {
      this.handlePatientSaveError(error);
    }
  }

  async getPatients() {
    return this.prismaService.patient.findMany({
      select: {
        id: true,
        name: true,
        surname: true,
        fiscalCode: true,
        birthday: true,
        treatments: true,
        status: true,
        activity: true,
        createdAt: true,
        school: { select: { id: true, name: true, number: true } },
      },
    });
  }

  async getPatient(id: string) {
    const patient = await this.prismaService.patient.findUnique({
      where: { id },
      include: PATIENT_DETAILS_INCLUDE,
    });

    if (!patient) throw new NotFoundException('Patient not found');

    return patient;
  }

  async updatePatient(id: string, payload: UpdatePatientDto) {
    try {
      return await this.prismaService.$transaction(async (tx) => {
        const patient = await tx.patient.update({
          where: { id },
          data: this.getPatientUpdateData(payload),
          include: PATIENT_DETAILS_INCLUDE,
        });
        if (payload.class === null && patient.class) {
          await tx.class.delete({ where: { patientId: id } });
          patient.class = null;
        }
        this.validateStudent(patient.activity, patient.schoolId, patient.class);
        return patient;
      });
    } catch (error) {
      this.handlePatientSaveError(error);
    }
  }

  async createContact(id: string, payload: CreatePatientContactDto) {
    const { birthday, email, fiscalCode, ...contact } = payload;

    try {
      const patient = await this.prismaService.patient.update({
        where: { id },
        data: {
          contacts: {
            create: {
              ...contact,
              birthday: new Date(birthday),
              email: email.toLowerCase(),
              fiscalCode: fiscalCode || null,
            },
          },
        },
        select: {
          contacts: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
        },
      });
      return patient.contacts;
    } catch (error) {
      this.handlePatientSaveError(error);
    }
  }

  async removeContact(id: string, contactId: string) {
    try {
      const patient = await this.prismaService.patient.update({
        where: { id },
        data: { contacts: { deleteMany: { id: contactId } } },
        select: { contacts: true },
      });
      return patient.contacts;
    } catch (error) {
      this.handlePatientSaveError(error);
    }
  }

  private validateStudent(
    activity: EActivity | undefined,
    schoolId: string | null | undefined,
    patientClass: { class: string; date: string | Date } | null | undefined,
  ): void {
    if (activity !== EActivity.student) return;
    if (!schoolId || !patientClass?.class.trim() || !patientClass.date) {
      throw new BadRequestException(
        'Students require a school, class, and class date.',
      );
    }
  }

  private getPatientUpdateData(
    payload: UpdatePatientDto,
  ): Prisma.PatientUncheckedUpdateInput {
    const {
      birthday,
      diagnosisDate,
      treatments,
      class: classInfo,
      ...data
    } = payload;

    const classData = classInfo ? this.getClassData(classInfo) : undefined;

    return {
      ...data,
      birthday: birthday ? new Date(birthday) : undefined,
      diagnosisDate:
        diagnosisDate === undefined
          ? undefined
          : diagnosisDate
            ? new Date(diagnosisDate)
            : null,
      treatments:
        treatments === undefined
          ? undefined
          : { deleteMany: {}, create: treatments },
      class: classData
        ? { upsert: { create: classData, update: classData } }
        : undefined,
    };
  }

  private getClassData({
    class: name,
    section,
    date,
  }: PatientClassDto): Prisma.ClassCreateWithoutPatientInput {
    return {
      class: name.trim(),
      section: section?.trim() || null,
      date: date ? new Date(date) : new Date(),
    };
  }

  private handlePatientSaveError(error: unknown): never {
    if (error instanceof Prisma.PrismaClientKnownRequestError) {
      if (error.code === 'P2002')
        throw new ConflictException('Fiscal code is already in use');
      if (error.code === 'P2025')
        throw new NotFoundException('Patient not found');
      if (error.code === 'P2003')
        throw new BadRequestException('School not found');
    }

    throw error;
  }
}
