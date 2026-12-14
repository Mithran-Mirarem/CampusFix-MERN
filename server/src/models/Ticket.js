import mongoose from 'mongoose';
import { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES } from '../constants/ticketOptions.js';

export { TICKET_CATEGORIES, TICKET_PRIORITIES, TICKET_STATUSES };

const activitySchema = new mongoose.Schema(
  {
    action: { type: String, required: true, maxlength: 80 },
    note: { type: String, trim: true, maxlength: 500, default: '' },
    changedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 100 },
    description: { type: String, required: true, trim: true, minlength: 10, maxlength: 1500 },
    category: { type: String, required: true, enum: TICKET_CATEGORIES },
    building: { type: String, required: true, trim: true, maxlength: 80 },
    room: { type: String, required: true, trim: true, maxlength: 24 },
    priority: { type: String, enum: TICKET_PRIORITIES, default: 'Medium' },
    status: { type: String, enum: TICKET_STATUSES, default: 'New' },
    reporter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    activity: { type: [activitySchema], default: [] },
  },
  { timestamps: true, versionKey: false }
);

ticketSchema.index({ reporter: 1, createdAt: -1 });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ category: 1, createdAt: -1 });

export const Ticket = mongoose.model('Ticket', ticketSchema);
