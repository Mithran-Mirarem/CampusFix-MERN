import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.JWT_SECRET = 'campusfix-integration-test-secret-keep-it-over-32-characters';
process.env.CLIENT_ORIGIN = 'http://localhost:5173';

const { createApp } = await import('../src/app.js');
const { User } = await import('../src/models/User.js');
const app = createApp();
let mongo;
let studentToken;
let otherStudentToken;
let staffToken;
let createdTicketId;

before(async () => {
  mongo = await MongoMemoryServer.create();
  await mongoose.connect(mongo.getUri());

  await request(app).post('/api/auth/register').send({
    name: 'Demo Student',
    email: 'student@example.com',
    password: 'CampusFix123',
  }).expect(201).then((response) => { studentToken = response.body.data.token; });

  await request(app).post('/api/auth/register').send({
    name: 'Other Student',
    email: 'other@example.com',
    password: 'CampusFix123',
  }).expect(201).then((response) => { otherStudentToken = response.body.data.token; });

  const passwordHash = await bcrypt.hash('StaffPassword123', 10);
  await User.create({ name: 'Demo Staff', email: 'staff@example.com', passwordHash, role: 'staff' });
  await request(app).post('/api/auth/login').send({
    email: 'staff@example.com',
    password: 'StaffPassword123',
  }).expect(200).then((response) => { staffToken = response.body.data.token; });
});

after(async () => {
  await mongoose.disconnect();
  await mongo?.stop();
});

test('health endpoint reports that the API is available', async () => {
  const response = await request(app).get('/api/health').expect(200);
  assert.equal(response.body.data.status, 'ok');
});

test('student can create a request and cannot manage its status', async () => {
  const response = await request(app)
    .post('/api/tickets')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({
      title: 'Water leak near library entrance',
      description: 'There is a continuous water leak near the main library entrance.',
      category: 'Plumbing',
      building: 'Library Block',
      room: 'Ground floor',
      priority: 'High',
    })
    .expect(201);

  createdTicketId = response.body.data.ticket._id;
  assert.equal(response.body.data.ticket.status, 'New');
  assert.equal(response.body.data.ticket.activity.length, 1);

  await request(app)
    .patch(`/api/tickets/${createdTicketId}/manage`)
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ status: 'In Progress' })
    .expect(403);
});

test('staff can view all tickets, update a request and create an activity record', async () => {
  const list = await request(app)
    .get('/api/tickets')
    .set('Authorization', `Bearer ${staffToken}`)
    .expect(200);
  assert.equal(list.body.data.pagination.total, 1);

  const update = await request(app)
    .patch(`/api/tickets/${createdTicketId}/manage`)
    .set('Authorization', `Bearer ${staffToken}`)
    .send({ status: 'In Progress', note: 'A technician has been assigned to inspect the leak.' })
    .expect(200);

  assert.equal(update.body.data.ticket.status, 'In Progress');
  assert.equal(update.body.data.ticket.activity.length, 2);
});

test('student cannot read another student account’s ticket and invalid transitions are blocked', async () => {
  await request(app)
    .get(`/api/tickets/${createdTicketId}`)
    .set('Authorization', `Bearer ${studentToken}`)
    .expect(200);

  await request(app)
    .get(`/api/tickets/${createdTicketId}`)
    .set('Authorization', `Bearer ${otherStudentToken}`)
    .expect(404);

  await request(app)
    .patch(`/api/tickets/${createdTicketId}/manage`)
    .set('Authorization', `Bearer ${staffToken}`)
    .send({ status: 'New' })
    .expect(409);
});

test('protected routes reject requests without a token', async () => {
  await request(app).get('/api/tickets').expect(401);
});

test('ticket validation rejects incomplete reports', async () => {
  await request(app)
    .post('/api/tickets')
    .set('Authorization', `Bearer ${studentToken}`)
    .send({ title: 'bad', description: 'short', category: 'Plumbing', building: 'A', room: '1' })
    .expect(400);
});
