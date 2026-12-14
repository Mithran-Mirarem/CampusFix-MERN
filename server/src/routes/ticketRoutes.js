import { Router } from 'express';
import {
  createTicket,
  getTicket,
  getTicketStats,
  listTickets,
  manageTicket,
} from '../controllers/ticketController.js';
import { requireAuth, requireStaff } from '../middleware/auth.js';
import { validate } from '../middleware/validate.js';
import { createTicketSchema, listQuerySchema, manageTicketSchema } from '../validators/ticketSchemas.js';

const router = Router();
router.use(requireAuth);

router.get('/stats', getTicketStats);
router.get('/', validate(listQuerySchema, 'query'), listTickets);
router.post('/', validate(createTicketSchema), createTicket);
router.get('/:ticketId', getTicket);
router.patch('/:ticketId/manage', requireStaff, validate(manageTicketSchema), manageTicket);

export default router;
