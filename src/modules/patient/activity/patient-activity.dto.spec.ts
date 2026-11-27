import 'reflect-metadata';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { describe, expect, it } from 'vitest';
import {
  CreateActivityDto,
  UpdateActivityDto,
} from './patient-activity.dto.js';

describe('activity request validation', () => {
  it('requires a class name and date when providing class info on creation', async () => {
    const dto = plainToInstance(CreateActivityDto, {
      classInfo: { section: 'A' },
    });
    const errors = await validate(dto);
    expect(
      errors
        .find((error) => error.property === 'classInfo')
        ?.children?.map((error) => error.property),
    ).toEqual(expect.arrayContaining(['class', 'date']));
  });

  it('accepts a partial nested class patch and rejects a blank class name', async () => {
    const valid = plainToInstance(UpdateActivityDto, {
      classInfo: { section: 'B' },
    });
    expect(await validate(valid)).toEqual([]);
    const invalid = plainToInstance(UpdateActivityDto, {
      classInfo: { class: ' ' },
    });
    expect(await validate(invalid)).toHaveLength(1);
  });
});
