import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Bursary, BursarySchema } from '../bursaries/bursary.schema';
import { UsersModule } from '../users/users.module';
import { Application, ApplicationSchema } from './application.schema';
import { ApplicationsController } from './applications.controller';
import { ApplicationsService } from './applications.service';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Application.name, schema: ApplicationSchema },
      { name: Bursary.name, schema: BursarySchema },
    ]),
    UsersModule,
  ],
  controllers: [ApplicationsController],
  providers: [ApplicationsService],
})
export class ApplicationsModule { }