import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UsersModule } from '../users/users.module';
import { BursariesController } from './bursaries.controller';
import { BursariesService } from './bursaries.service';
import { Bursary, BursarySchema } from './bursary.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Bursary.name, schema: BursarySchema }]),
    UsersModule,
  ],
  controllers: [BursariesController],
  providers: [BursariesService],
})
export class BursariesModule { }