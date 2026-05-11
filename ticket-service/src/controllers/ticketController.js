const { Ticket, TICKET_PRIORITY } = require('../models/Ticket');
const { isStaffRole } = require('../middleware/ticketAccess');

function customerCanAccessTicket(ticket, viewerRole, viewerUserId, viewerEmail) {
  if (isStaffRole(viewerRole)) {
    return true;
  }
  if (viewerUserId && ticket.customerId === viewerUserId) {
    return true;
  }
  if (
    viewerEmail &&
    ticket.customerEmail &&
    ticket.customerEmail.toLowerCase() === viewerEmail.toLowerCase()
  ) {
    return true;
  }
  return false;
}

async function createTicket(req, res, next) {
  try {
    const { title, description, priority } = req.body;
    const customerId =
      (req.body.customerId || '').trim() ||
      (req.viewerRole === 'CUSTOMER' ? req.viewerUserId : '');
    if (!customerId) {
      return res.status(400).json({ message: 'customerId is required' });
    }
    const customerEmail = (
      req.body.customerEmail ||
      req.viewerEmail ||
      ''
    ).trim();

    if (req.viewerRole === 'CUSTOMER') {
      if (!req.viewerUserId || customerId !== req.viewerUserId) {
        return res.status(403).json({
          message: 'Customers may only create tickets for their own account',
        });
      }
    }

    const createPayload = {
      title,
      description: description ?? '',
      customerId,
      customerEmail,
    };
    if (
      isStaffRole(req.viewerRole) &&
      priority &&
      TICKET_PRIORITY.includes(priority)
    ) {
      createPayload.priority = priority;
    }

    const ticket = await Ticket.create(createPayload);

    const ticketId = ticket._id.toString();
    void req.notificationClient.notifyTicketEvent(
      {
        ticketId,
        message: `New ticket from customer: ${title}`,
        type: 'created',
        recipientRole: 'staff',
        recipientId: '__all_staff__',
      },
      'ticket-service'
    );

    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
}

async function getAllTickets(req, res, next) {
  try {
    let query = {};
    if (!isStaffRole(req.viewerRole)) {
      if (req.viewerRole !== 'CUSTOMER') {
        return res.status(403).json({ message: 'Forbidden' });
      }
      if (!req.viewerUserId) {
        return res.status(400).json({
          message: 'X-User-Id header is required for customer ticket list',
        });
      }
      query = { customerId: req.viewerUserId };
    }

    const tickets = await Ticket.find(query).sort({ createdAt: -1 }).lean();
    res.json(tickets);
  } catch (err) {
    next(err);
  }
}

async function getTicketById(req, res, next) {
  try {
    const { id } = req.params;
    const ticket = await Ticket.findById(id).lean();
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    if (!customerCanAccessTicket(ticket, req.viewerRole, req.viewerUserId, req.viewerEmail)) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (err) {
    next(err);
  }
}

async function updateTicketStatus(req, res, next) {
  try {
    const { id } = req.params;
    const { status } = req.body;
    const existing = await Ticket.findById(id);
    if (!existing) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    const ticket = await Ticket.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    );
    res.json(ticket);
  } catch (err) {
    next(err);
  }
}

async function assignTicket(req, res, next) {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      id,
      { assignedTo: assignedTo ?? null },
      { new: true, runValidators: true }
    );
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (err) {
    next(err);
  }
}

async function updateTicketPriority(req, res, next) {
  try {
    const { id } = req.params;
    const { priority } = req.body;
    const ticket = await Ticket.findByIdAndUpdate(
      id,
      { priority },
      { new: true, runValidators: true }
    );
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    res.json(ticket);
  } catch (err) {
    next(err);
  }
}

async function addStaffReply(req, res, next) {
  try {
    const { id } = req.params;
    const { message, agentId } = req.body;
    const reply = {
      message,
      agentId: agentId != null && String(agentId).trim() ? String(agentId).trim() : null,
      recordedAt: new Date(),
    };
    const ticket = await Ticket.findByIdAndUpdate(
      id,
      { $push: { staffReplies: reply } },
      { new: true, runValidators: true }
    ).lean();
    if (!ticket) {
      return res.status(404).json({ message: 'Ticket not found' });
    }
    res.status(201).json(ticket);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  createTicket,
  getAllTickets,
  getTicketById,
  updateTicketStatus,
  assignTicket,
  updateTicketPriority,
  addStaffReply,
};
