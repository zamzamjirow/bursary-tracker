import { INestApplication, ValidationPipe } from '@nestjs/common';
import { getConnectionToken } from '@nestjs/mongoose';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from './../src/app.module';

describe('Main workflow (e2e)', () => {
  let app: INestApplication;
  const stamp = Date.now();
  const emails = [`provider${stamp}@example.com`, `student${stamp}@example.com`];
  let bursaryId: string;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
  }, 30000);

  afterAll(async () => {
    const db = app.get(getConnectionToken());
    await db.collection('users').deleteMany({ email: { $in: emails } });
    const bursaries = await db.collection('bursaries').find({ title: `Test ${stamp}` }).toArray();
    const ids = bursaries.map((b: any) => b._id);
    await db.collection('applications').deleteMany({ bursaryId: { $in: ids } });
    await db.collection('bursaries').deleteMany({ _id: { $in: ids } });
    await app.close();
  });

  async function signUp(email: string, role: string) {
    const server = app.getHttpServer();
    await request(server).post('/users/register').send({ name: 'Test', email, password: 'password123', role }).expect(201);
    const res = await request(server).post('/users/login').send({ email, password: 'password123' }).expect(200);
    return `Bearer ${res.body.token}`;
  }

  it('lets a student apply and a provider accept', async () => {
    const server = app.getHttpServer();
    const provider = await signUp(emails[0], 'provider');
    const student = await signUp(emails[1], 'student');

    const bursary = await request(server)
      .post('/bursaries')
      .set('Authorization', provider)
      .send({ title: `Test ${stamp}`, description: 'Test', amount: 1000, deadline: '2099-01-01' })
      .expect(201);
    bursaryId = bursary.body._id;

    const application = await request(server)
      .post('/applications')
      .set('Authorization', student)
      .send({ bursaryId })
      .expect(201);

    await request(server).post('/applications').set('Authorization', student).send({ bursaryId }).expect(409);

    await request(server)
      .patch(`/applications/${application.body._id}`)
      .set('Authorization', provider)
      .send({ status: 'accepted' })
      .expect(200);

    const mine = await request(server).get('/applications').set('Authorization', student).expect(200);
    expect(mine.body[0].status).toBe('accepted');
  }, 30000);
});