import { ConflictException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { hash } from 'bcryptjs';
import { User } from './user.schema';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) { }

  async register(dto: RegisterDto) {
    const passwordHash = await hash(dto.password, 10);
    try {
      const user = await this.userModel.create({
        name: dto.name,
        email: dto.email,
        role: dto.role,
        passwordHash,
      });
      return { id: user.id, name: user.name, email: user.email, role: user.role };
    } catch (error: any) {
      if (error.code === 11000) {
        throw new ConflictException('Email already registered');
      }
      throw error;
    }
  }
}