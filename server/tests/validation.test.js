import test from 'node:test';
import assert from 'node:assert/strict';
import { registerSchema } from '../src/validators/authSchemas.js';
import { createTicketSchema, listQuerySchema, manageTicketSchema } from '../src/validators/ticketSchemas.js';

test('registration normalises email and accepts a strong password', () => {
  const result = registerSchema.safeParse({
    name: '  Mira Student  ',
    email: '  STUDENT@EXAMPLE.COM ',
    password: 'CampusFix123',
  });
  assert.equal(result.success, true);
  assert.equal(result.data.name, 'Mira Student');
  assert.equal(result.data.email, 'student@example.com');
});

test('registration rejects weak passwords and invalid email addresses', () => {
  assert.equal(registerSchema.safeParse({ name: 'AB', email: 'bad-email', password: 'short' }).success, false);
});

test('ticket creation enforces useful descriptions and valid categories', () => {
  const valid = {
    title: 'Projector is not working',
    description: 'The projector in the second floor lab does not turn on.',
    category: 'Classroom Equipment',
    building: 'Main Block',
    room: 'Lab 204',
  };
  assert.equal(createTicketSchema.safeParse(valid).success, true);
  assert.equal(createTicketSchema.safeParse({ ...valid, description: 'Broken' }).success, false);
  assert.equal(createTicketSchema.safeParse({ ...valid, category: 'Not a category' }).success, false);
});

test('ticket list query applies safe pagination defaults and caps page size', () => {
  const defaults = listQuerySchema.safeParse({});
  assert.equal(defaults.success, true);
  assert.equal(defaults.data.page, 1);
  assert.equal(defaults.data.limit, 10);
  assert.equal(listQuerySchema.safeParse({ limit: '500' }).success, false);
});

test('staff management needs at least one actual update', () => {
  assert.equal(manageTicketSchema.safeParse({}).success, false);
  assert.equal(manageTicketSchema.safeParse({ note: 'Technician has inspected the room.' }).success, true);
  assert.equal(manageTicketSchema.safeParse({ status: 'Unknown' }).success, false);
});
