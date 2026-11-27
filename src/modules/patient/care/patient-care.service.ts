import type { PatientCare, Prisma } from '../../../generated/prisma/client.js';
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import { patientQuery } from '../patient-query.js';
import { PatientCareDto } from './patient-care.dto.js';

const includeTreatments = {
  treatments: { orderBy: { id: 'asc' } },
} satisfies Prisma.PatientCareInclude;
type CareWithTreatments = Prisma.PatientCareGetPayload<{
  include: typeof includeTreatments;
}>;

function careData({
  diagnosisDate,
  ...data
}: Omit<PatientCareDto, 'treatments'>): Pick<
  Partial<PatientCare>,
  'diagnosis' | 'diagnosisDate' | 'notes'
> {
  return {
    ...data,
    diagnosisDate:
      diagnosisDate == null ? diagnosisDate : new Date(diagnosisDate),
  };
}

@Injectable()
export class PatientCareService {
  constructor(private readonly prisma: PrismaService) {}

  create(
    patientId: string,
    { treatments, ...payload }: PatientCareDto,
  ): Promise<CareWithTreatments> {
    return patientQuery(
      this.prisma.patientCare.create({
        data: {
          ...careData(payload),
          treatments: treatments ? { create: treatments } : undefined,
          patient: { connect: { id: patientId } },
        },
        include: includeTreatments,
      }),
      'Patient',
      'Patient already has a care record',
    );
  }

  get(patientId: string): Promise<CareWithTreatments> {
    return patientQuery(
      this.prisma.patientCare.findUniqueOrThrow({
        where: { patientId },
        include: includeTreatments,
      }),
      'Care record',
    );
  }

  update(
    patientId: string,
    { treatments, ...payload }: PatientCareDto,
  ): Promise<CareWithTreatments> {
    const update = (
      db: Prisma.TransactionClient,
    ): Promise<CareWithTreatments> =>
      db.patientCare.update({
        where: { patientId },
        data: {
          ...careData(payload),
          treatments:
            treatments === undefined
              ? undefined
              : { deleteMany: {}, create: treatments ?? [] },
        },
        include: includeTreatments,
      });

    return patientQuery(
      treatments === undefined
        ? update(this.prisma)
        : this.prisma.$transaction(update, { isolationLevel: 'Serializable' }),
      'Care record',
    );
  }

  async remove(patientId: string): Promise<void> {
    await patientQuery(
      this.prisma.patientCare.delete({ where: { patientId } }),
      'Care record',
    );
  }
}
