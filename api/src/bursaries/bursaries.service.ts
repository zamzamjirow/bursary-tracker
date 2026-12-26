import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bursary } from './bursary.schema';
import { CreateBursaryDto } from './create-bursary.dto';
import { UpdateBursaryDto } from './update-bursary.dto';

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

  async findOne(id: string) {
    const bursary = await this.bursaryModel.findById(id);
    if (!bursary) throw new NotFoundException('Bursary not found');
    return bursary;
  }

  async update(id: string, dto: UpdateBursaryDto, userId: string) {
    const bursary = await this.findOwn(id, userId);
    const changes = Object.fromEntries(
      Object.entries(dto).filter(([, value]) => value !== undefined),
    );
    bursary.set(changes);
    return bursary.save();
  }

  async remove(id: string, userId: string) {
    const bursary = await this.findOwn(id, userId);
    await bursary.deleteOne();
  }

  private async findOwn(id: string, userId: string) {
    const bursary = await this.findOne(id);
    if (bursary.providerId.toString() !== userId) {
      throw new ForbiddenException('This is not your bursary');
    }
    return bursary;
  }
}