import { Body, Controller, Get, Post, Query, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../users/auth.guard';
import { Roles, RolesGuard } from '../users/roles.guard';
import { BursariesService } from './bursaries.service';
import { CreateBursaryDto } from './create-bursary.dto';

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
}