import type { Patient, School } from '../../generated/prisma/client.js';
import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../core/configs/prisma/prisma.service.js';
import { Prisma } from '../../generated/prisma/client.js';
import { CreateSchoolDto } from './dto/create-school.dto.js';
import { GetSchoolsDto } from './dto/get-schools.dto.js';

type SchoolWithPatients = School & {
  patients: Pick<Patient, 'id' | 'name' | 'surname'>[];
};

@Injectable()
export class SchoolService {
  constructor(private readonly prisma: PrismaService) {}

  async create(payload: CreateSchoolDto): Promise<School> {
    try {
      return await this.prisma.school.create({
        data: {
          ...payload,
          email: payload.email ?? '',
          notes: payload.notes ?? '',
          phoneNumber: payload.phoneNumber || null,
        },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException('Patient not found');
      }
      throw error;
    }
  }

  async findAll(query: GetSchoolsDto): Promise<School[]> {
    const terms = query.search?.trim().split(/\s+/).filter(Boolean) ?? [];

    return this.prisma.school.findMany({
      where: {
        AND: terms.map((term) => {
          const number = Number(term);
          return {
            OR: [
              ...['name', 'email', 'phoneNumber'].map((field) => ({
                [field]: { contains: term, mode: 'insensitive' },
              })),
              ...(Number.isInteger(number) &&
              number >= 1 &&
              number <= 2147483647
                ? [{ number }]
                : []),
            ],
          };
        }),
      },
      orderBy: [{ name: 'asc' }, { number: 'asc' }, { id: 'asc' }],
    });
  }

  async findOne(id: string): Promise<SchoolWithPatients> {
    const school = await this.prisma.school.findUnique({
      where: { id },
      include: {
        patientActivities: {
          select: {
            patient: { select: { id: true, name: true, surname: true } },
          },
          orderBy: [{ patient: { surname: 'asc' } }, { patientId: 'asc' }],
        },
      },
    });
    if (!school) throw new NotFoundException('School not found');
    const { patientActivities, ...details } = school;
    return {
      ...details,
      patients: patientActivities.map(({ patient }) => patient),
    };
  }
}
