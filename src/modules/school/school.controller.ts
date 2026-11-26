import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { SchoolService } from './school.service.js';
import { CreateSchoolDto } from './dto/create-school.dto.js';
import { GetSchoolsDto } from './dto/get-schools.dto.js';

@Controller('api/schools')
export class SchoolController {
  constructor(private readonly schools: SchoolService) {}

  @Post()
  create(@Body() payload: CreateSchoolDto) {
    return this.schools.create(payload);
  }

  @Get()
  findAll(@Query() query: GetSchoolsDto) {
    return this.schools.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.schools.findOne(id);
  }
}
