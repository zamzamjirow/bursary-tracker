import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bursary } from './bursary.schema';
import { CreateBursaryDto } from './create-bursary.dto';

@Injectable()
export class BursariesService {
  constructor(@InjectModel(Bursary.name) private bursaryModel: Model<Bursary>) { }

  create(dto: CreateBursaryDto, userId: string) {
    return this.bursaryModel.create({ ...dto, providerId: new Types.ObjectId(userId) });
  }

  async findAll(page = 1, search = '') {
    const limit = 10;
    const safe = search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const filter = safe ? { title: { $regex: safe, $options: 'i' } } : {};
    const items = await this.bursaryModel
      .find(filter)
      .sort({ deadline: 1 })
      .skip((page - 1) * limit)
      .limit(limit);
    const total = await this.bursaryModel.countDocuments(filter);
    return { items, total, page };
  }
}