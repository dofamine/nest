import type { PatientCare, Prisma } from '../../../generated/prisma/client.js';
import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../core/configs/prisma/prisma.service.js';
import { patientQuery } from '../patient-query.js';
import { PatientCareDto, UpdatePatientCareDto } from './patient-care.dto.js';
import type { UpdateTreatmentDto } from './patient-treatment.dto.js';

const includeTreatments = {
  treatments: { orderBy: { id: 'asc' } },
} satisfies Prisma.PatientCareInclude;
type CareWithTreatments = Prisma.PatientCareGetPayload<{
  include: typeof includeTreatments;
}>;

function treatmentChanges(
  entries: UpdateTreatmentDto[] | null | undefined,
): Prisma.TreatmentUpdateManyWithoutPatientCareNestedInput | undefined {
  if (entries === undefined) return undefined;
  if (entries === null) return { deleteMany: {} };
  const create: Prisma.TreatmentCreateWithoutPatientCareInput[] = [];
  const update: Prisma.TreatmentUpdateWithWhereUniqueWithoutPatientCareInput[] =
    [];
  const updatedIds = new Set<string>();
  for (const { id, treatments, frequency } of entries) {
    if (id !== undefined) {
      if (updatedIds.has(id)) {
        throw new BadRequestException(
          'Each treatment ID can appear only once.',
        );
      }
      updatedIds.add(id);
      update.push({ where: { id }, data: { treatments, frequency } });
    } else {
      if (treatments === undefined || frequency === undefined) {
        throw new BadRequestException(
          'New treatments require treatments and frequency.',
        );
      }
      create.push({ treatments, frequency });
    }
  }
  return { create, update };
}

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
    { treatments, ...payload }: UpdatePatientCareDto,
  ): Promise<CareWithTreatments> {
    return patientQuery(
      this.prisma.patientCare.update({
        where: { patientId },
        data: {
          ...careData(payload),
          treatments: treatmentChanges(treatments),
        },
        include: includeTreatments,
      }),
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
