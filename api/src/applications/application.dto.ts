import { IsIn, IsMongoId } from 'class-validator';

export class CreateApplicationDto {
  @IsMongoId()
  bursaryId!: string;
}

export class UpdateStatusDto {
  @IsIn(['accepted', 'rejected'])
  status!: string;
}