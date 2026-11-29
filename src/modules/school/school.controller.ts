import {
  Body,
  Controller,
  Delete,
  HttpCode,
  HttpStatus,
  Put,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { SchoolService } from './school.service.js';
import { CreateSchoolDto } from './dto/create-school.dto.js';
import { GetSchoolsDto } from './dto/get-schools.dto.js';

@Controller('schools')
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

  @Put(':id')
  update(@Param('id') id: string, @Body() payload: CreateSchoolDto) {
    return this.schools.update(id, payload);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.schools.remove(id);
  }
}
