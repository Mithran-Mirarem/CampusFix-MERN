import { z } from 'zod';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../constants/ticketOptions.js';

export const createTicketSchema = z.object({
  title: z.string().trim().min(5, 'Title must contain at least 5 characters.').max(100),
  description: z.string().trim().min(10, 'Description must contain at least 10 characters.').max(1500),
  category: z.enum(TICKET_CATEGORIES),
  building: z.string().trim().min(2, 'Enter a building or block.').max(80),
  room: z.string().trim().min(1, 'Enter a room or area.').max(24),
  priority: z.enum(TICKET_PRIORITIES).default('Medium'),
});

export const manageTicketSchema = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  note: z.string().trim().max(500).optional().default(''),
}).refine((value) => value.status || value.priority || value.note, {
  message: 'Provide a status, priority or update note.',
});

export const listQuerySchema = z.object({
  status: z.enum(TICKET_STATUSES).optional(),
  category: z.enum(TICKET_CATEGORIES).optional(),
  priority: z.enum(TICKET_PRIORITIES).optional(),
  search: z.string().trim().max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});
