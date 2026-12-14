import { TICKET_STATUSES } from '../constants/ticketOptions.js';

const allowedTransitions = {
  New: ['In Progress', 'Rejected'],
  'In Progress': ['On Hold', 'Resolved', 'Rejected'],
  'On Hold': ['In Progress', 'Rejected'],
  Resolved: ['In Progress'],
  Rejected: ['New'],
};

export function canTransition(fromStatus, toStatus) {
  if (!TICKET_STATUSES.includes(fromStatus) || !TICKET_STATUSES.includes(toStatus)) {
    return false;
  }
  return fromStatus === toStatus || (allowedTransitions[fromStatus] ?? []).includes(toStatus);
}

export function getAllowedTransitions(status) {
  return [...(allowedTransitions[status] ?? [])];
}
