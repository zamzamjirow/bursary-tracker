import { Body, Controller, Delete, Get, HttpCode, Param, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AuthGuard } from '../users/auth.guard';
import { Roles, RolesGuard } from '../users/roles.guard';
import { BursariesService } from './bursaries.service';
import { CreateBursaryDto } from './create-bursary.dto';
import { UpdateBursaryDto } from './update-bursary.dto';

@Controller('bursaries')
@UseGuards(AuthGuard, RolesGuard)
export class BursariesController {
  constructor(private readonly bursariesService: BursariesService) { }

  @Post()
  @Roles('provider')
  create(@Body() dto: CreateBursaryDto, @Req() request: any) {
    return this.bursariesService.create(dto, request.user.sub);
  }

  @Get()
  findAll(@Query('page') page?: string, @Query('search') search?: string) {
    return this.bursariesService.findAll(Math.max(1, Number(page) || 1), String(search ?? ''));
  }

  @Get(':id')
  findOne(@Param('id', ParseObjectIdPipe) id: any) {
    return this.bursariesService.findOne(String(id));
  }

  @Patch(':id')
  @Roles('provider')
  update(@Param('id', ParseObjectIdPipe) id: any, @Body() dto: UpdateBursaryDto, @Req() request: any) {
    return this.bursariesService.update(String(id), dto, request.user.sub);
  }

  @Delete(':id')
  @Roles('provider')
  @HttpCode(204)
  remove(@Param('id', ParseObjectIdPipe) id: any, @Req() request: any) {
    return this.bursariesService.remove(String(id), request.user.sub);
  }
}