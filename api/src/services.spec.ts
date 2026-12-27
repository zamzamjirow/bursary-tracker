import { BadRequestException, ConflictException, ForbiddenException, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { ApplicationsService } from './applications/applications.service';
import { BursariesService } from './bursaries/bursaries.service';
import { UsersService } from './users/users.service';

describe('UsersService', () => {
  it('rejects an email that is already registered', async () => {
    const users: any = { create: async () => { throw { code: 11000 }; } };
    const service = new UsersService(users, {} as any);
    await expect(
      service.register({ name: 'A', email: 'a@example.com', password: 'password123' }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects a login for an unknown email', async () => {
    const users: any = { findOne: () => ({ select: async () => null }) };
    const service = new UsersService(users, {} as any);
    await expect(
      service.login({ email: 'a@example.com', password: 'password123' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});

describe('BursariesService', () => {
  it('says not found for a missing bursary', async () => {
    const bursaries: any = { findById: async () => null };
    const service = new BursariesService(bursaries);
    await expect(service.findOne('1')).rejects.toThrow(NotFoundException);
  });

  it('stops a provider deleting another provider\'s bursary', async () => {
    const bursaries: any = { findById: async () => ({ providerId: 'owner' }) };
    const service = new BursariesService(bursaries);
    await expect(service.remove('1', 'someone-else')).rejects.toThrow(ForbiddenException);
  });
});

describe('ApplicationsService', () => {
  it('rejects an application after the deadline', async () => {
    const bursaries: any = { findById: async () => ({ deadline: new Date('2020-01-01') }) };
    const service = new ApplicationsService({} as any, bursaries);
    await expect(
      service.apply('1', '507f1f77bcf86cd799439011'),
    ).rejects.toThrow(BadRequestException);
  });

  it('rejects a second application', async () => {
    const applications: any = { exists: async () => true };
    const bursaries: any = { findById: async () => ({ _id: '1', deadline: new Date('2099-01-01') }) };
    const service = new ApplicationsService(applications, bursaries);
    await expect(
      service.apply('1', '507f1f77bcf86cd799439011'),
    ).rejects.toThrow(ConflictException);
  });
});