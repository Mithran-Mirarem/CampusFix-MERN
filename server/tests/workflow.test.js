import test from 'node:test';
import assert from 'node:assert/strict';
import { canTransition, getAllowedTransitions } from '../src/services/ticketWorkflow.js';

test('new requests can be picked up or rejected by staff', () => {
  assert.equal(canTransition('New', 'In Progress'), true);
  assert.equal(canTransition('New', 'Rejected'), true);
  assert.deepEqual(getAllowedTransitions('New'), ['In Progress', 'Rejected']);
});

test('active requests can be put on hold, resolved or rejected', () => {
  assert.equal(canTransition('In Progress', 'On Hold'), true);
  assert.equal(canTransition('In Progress', 'Resolved'), true);
  assert.equal(canTransition('In Progress', 'Rejected'), true);
});

test('terminal states can only be reopened through the defined path', () => {
  assert.equal(canTransition('Resolved', 'In Progress'), true);
  assert.equal(canTransition('Rejected', 'New'), true);
  assert.equal(canTransition('Resolved', 'Rejected'), false);
  assert.equal(canTransition('Rejected', 'Resolved'), false);
});

test('unknown statuses and transitions are rejected', () => {
  assert.equal(canTransition('Unknown', 'New'), false);
  assert.equal(canTransition('New', 'Unknown'), false);
});
