import mongoose from 'mongoose';
import { Ticket, TICKET_STATUSES } from '../models/Ticket.js';
import { HttpError } from '../services/httpError.js';
import { canTransition, getAllowedTransitions } from '../services/ticketWorkflow.js';

function scopeFor(user) {
  return user.role === 'staff' ? {} : { reporter: user._id };
}

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export async function createTicket(req, res) {
  const ticket = await Ticket.create({
    ...req.body,
    reporter: req.user._id,
    activity: [{
      action: 'Request submitted',
      note: 'Your request has been added to the maintenance queue.',
      changedBy: req.user._id,
    }],
  });

  await ticket.populate('reporter', 'name email');
  res.status(201).json({ success: true, data: { ticket } });
}

export async function listTickets(req, res) {
  const { status, category, priority, search, page, limit } = req.validatedQuery ?? req.query;
  const filter = { ...scopeFor(req.user) };

  if (status) filter.status = status;
  if (category) filter.category = category;
  if (priority) filter.priority = priority;
  if (search) {
    const pattern = new RegExp(escapeRegex(search), 'i');
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { building: pattern },
      { room: pattern },
    ];
  }

  const skip = (page - 1) * limit;
  const [tickets, total] = await Promise.all([
    Ticket.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('reporter', 'name email')
      .select('-activity'),
    Ticket.countDocuments(filter),
  ]);

  res.json({
    success: true,
    data: {
      tickets,
      pagination: {
        page,
        limit,
        total,
        pages: Math.max(1, Math.ceil(total / limit)),
      },
    },
  });
}

export async function getTicket(req, res) {
  const filter = { _id: req.params.ticketId, ...scopeFor(req.user) };
  const ticket = await Ticket.findOne(filter)
    .populate('reporter', 'name email')
    .populate('activity.changedBy', 'name role');

  if (!ticket) throw new HttpError(404, 'Request not found.');
  res.json({ success: true, data: { ticket, allowedTransitions: req.user.role === 'staff' ? getAllowedTransitions(ticket.status) : [] } });
}

export async function manageTicket(req, res) {
  if (!mongoose.isValidObjectId(req.params.ticketId)) {
    throw new HttpError(400, 'The request identifier is invalid.');
  }

  const ticket = await Ticket.findById(req.params.ticketId);
  if (!ticket) throw new HttpError(404, 'Request not found.');

  const { status, priority, note = '' } = req.body;
  const activityChanges = [];
  const statusChanged = Boolean(status && status !== ticket.status);

  if (statusChanged) {
    if (!canTransition(ticket.status, status)) {
      throw new HttpError(409, `A request cannot move from ${ticket.status} to ${status}.`);
    }
    const previousStatus = ticket.status;
    ticket.status = status;
    activityChanges.push({
      action: `Status changed: ${previousStatus} → ${status}`,
      note,
      changedBy: req.user._id,
    });
  }

  if (priority && priority !== ticket.priority) {
    const previousPriority = ticket.priority;
    ticket.priority = priority;
    activityChanges.push({
      action: `Priority changed: ${previousPriority} → ${priority}`,
      note: '',
      changedBy: req.user._id,
    });
  }

  if (note && !statusChanged) {
    activityChanges.push({
      action: 'Staff update added',
      note,
      changedBy: req.user._id,
    });
  }

  if (activityChanges.length === 0) {
    throw new HttpError(400, 'No changes were made to this request.');
  }

  ticket.activity.push(...activityChanges);
  await ticket.save();
  await ticket.populate('reporter', 'name email');
  await ticket.populate('activity.changedBy', 'name role');

  res.json({ success: true, data: { ticket } });
}

export async function getTicketStats(req, res) {
  const baseFilter = scopeFor(req.user);
  const [total, statusCounts, categoryCounts, highPriority] = await Promise.all([
    Ticket.countDocuments(baseFilter),
    Ticket.aggregate([
      { $match: baseFilter },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]),
    Ticket.aggregate([
      { $match: baseFilter },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1, _id: 1 } },
    ]),
    Ticket.countDocuments({ ...baseFilter, priority: 'High', status: { $nin: ['Resolved', 'Rejected'] } }),
  ]);

  const byStatus = Object.fromEntries(TICKET_STATUSES.map((value) => [value, 0]));
  for (const item of statusCounts) byStatus[item._id] = item.count;

  res.json({
    success: true,
    data: {
      total,
      active: byStatus.New + byStatus['In Progress'] + byStatus['On Hold'],
      resolved: byStatus.Resolved,
      highPriority,
      byStatus,
      byCategory: categoryCounts.map(({ _id, count }) => ({ category: _id, count })),
    },
  });
}
