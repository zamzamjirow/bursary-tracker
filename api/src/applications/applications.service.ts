import { BadRequestException, ConflictException, ForbiddenException, Injectable, NotFoundException, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Bursary } from '../bursaries/bursary.schema';
import { Application } from './application.schema';

@Injectable()
export class ApplicationsService implements OnModuleInit {
  constructor(
    @InjectModel(Application.name) private applicationModel: Model<Application>,
    @InjectModel(Bursary.name) private bursaryModel: Model<Bursary>,
  ) { }

  async onModuleInit() {
    try {
      await this.applicationModel.createIndexes();
      console.log('Application indexes are ready');
    } catch (error: any) {
      console.log('INDEX PROBLEM:', error.message);
    }
  }

  async apply(bursaryId: string, studentId: string) {
    const bursary = await this.bursaryModel.findById(bursaryId);
    if (!bursary) throw new NotFoundException('Bursary not found');
    if (bursary.deadline < new Date()) {
      throw new BadRequestException('The deadline has passed');
    }
    const application = { studentId: new Types.ObjectId(studentId), bursaryId: bursary._id };
    if (await this.applicationModel.exists(application)) {
      throw new ConflictException('You already applied');
    }
    try {
      return await this.applicationModel.create(application);
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException('You already applied');
      }
      throw error;
    }
  }

  async findAll(userId: string, role: string) {
    if (role === 'student') {
      return this.applicationModel
        .find({ studentId: new Types.ObjectId(userId) })
        .populate('bursaryId', 'title amount deadline');
    }
    const mine = await this.bursaryModel.find({ providerId: new Types.ObjectId(userId) });
    return this.applicationModel
      .find({ bursaryId: { $in: mine.map((b) => b._id) } })
      .populate('bursaryId', 'title')
      .populate('studentId', 'name email');
  }

  async updateStatus(id: string, status: string, providerId: string) {
    const application = await this.applicationModel.findById(id);
    if (!application) throw new NotFoundException('Application not found');
    const bursary = await this.bursaryModel.findById(application.bursaryId);
    if (!bursary || bursary.providerId.toString() !== providerId) {
      throw new ForbiddenException('This is not your bursary');
    }
    application.status = status;
    return application.save();
  }
}