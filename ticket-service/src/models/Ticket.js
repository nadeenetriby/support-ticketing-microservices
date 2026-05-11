const mongoose = require('mongoose');

const STATUS = ['Open', 'In Progress', 'Closed'];
const PRIORITY = ['Low', 'Medium', 'High'];

const staffReplySchema = new mongoose.Schema(
  {
    message: { type: String, required: true, trim: true },
    agentId: { type: String, default: null, trim: true },
    recordedAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const ticketSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, default: '' },
    status: {
      type: String,
      enum: STATUS,
      default: 'Open',
    },
    priority: {
      type: String,
      enum: PRIORITY,
      default: 'Medium',
    },
    assignedTo: { type: String, default: null },
    customerId: { type: String, required: true, trim: true },
    customerEmail: { type: String, default: '', trim: true },
    staffReplies: { type: [staffReplySchema], default: [] },
    createdAt: { type: Date, default: Date.now },
  },
  {
    versionKey: false,
  }
);

ticketSchema.index({ createdAt: -1 });
ticketSchema.index({ priority: -1, createdAt: 1 });
ticketSchema.index({ customerId: 1, createdAt: -1 });

module.exports = {
  Ticket: mongoose.model('Ticket', ticketSchema),
  TICKET_STATUS: STATUS,
  TICKET_PRIORITY: PRIORITY,
};
