import { Body, Controller, Get, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { ParseObjectIdPipe } from '@nestjs/mongoose';
import { AuthGuard } from '../users/auth.guard';
import { Roles, RolesGuard } from '../users/roles.guard';
import { CreateApplicationDto, UpdateStatusDto } from './application.dto';
import { ApplicationsService } from './applications.service';

@Controller('applications')
@UseGuards(AuthGuard, RolesGuard)
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) { }

  @Post()
  @Roles('student')
  apply(@Body() dto: CreateApplicationDto, @Req() request: any) {
    return this.applicationsService.apply(dto.bursaryId, request.user.sub);
  }

  @Get()
  findAll(@Req() request: any) {
    return this.applicationsService.findAll(request.user.sub, request.user.role);
  }

  @Patch(':id')
  @Roles('provider')
  updateStatus(@Param('id', ParseObjectIdPipe) id: any, @Body() dto: UpdateStatusDto, @Req() request: any) {
    return this.applicationsService.updateStatus(String(id), dto.status, request.user.sub);
  }
}