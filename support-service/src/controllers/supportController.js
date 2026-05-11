async function assignToAgent(req, res, next) {
  try {
    const { id } = req.params;
    const { assignedTo } = req.body;
    const { data } = await req.ticketClient.put(`/tickets/${id}/assign`, {
      assignedTo,
    });

    void req.notificationClient.notifyTicketEvent(
      {
        ticketId: id,
        message: `Your ticket "${data.title}" was assigned to ${assignedTo}`,
        type: 'assigned',
        recipientRole: 'customer',
        recipientId: data.customerId,
        recipientEmail: data.customerEmail || undefined,
      },
      'support-service'
    );

    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function addResponse(req, res, next) {
  try {
    const { id } = req.params;
    const { message, agentId } = req.body;
    const payload = { message };
    if (agentId != null && String(agentId).trim()) {
      payload.agentId = String(agentId).trim();
    }
    const { data } = await req.ticketClient.post(`/tickets/${id}/replies`, payload);
    res.status(201).json(data);
  } catch (err) {
    next(err);
  }
}

async function resolveTicket(req, res, next) {
  try {
    const { id } = req.params;

    const { data: ticket } = await req.ticketClient.get(`/tickets/${id}`);

    if (!ticket.assignedTo) {
      return res.status(400).json({
        message: 'Ticket must be assigned before it can be resolved',
      });
    }

    if (ticket.status === 'Closed') {
      return res.status(400).json({
        message: 'Ticket is already closed',
      });
    }

    const { data: updated } = await req.ticketClient.put(
      `/tickets/${id}/status`,
      { status: 'Closed' }
    );

    void req.notificationClient.notifyTicketEvent(
      {
        ticketId: id,
        message: `Your ticket "${ticket.title}" has been resolved`,
        type: 'resolved',
        recipientRole: 'customer',
        recipientId: ticket.customerId,
        recipientEmail: ticket.customerEmail || undefined,
      },
      'support-service'
    );

    res.json(updated);
  } catch (err) {
    next(err);
  }
}

async function resolveNextByPriority(req, res, next) {
  try {
    const { data: tickets } = await req.ticketClient.get('/tickets');

    const openTickets = tickets.filter(
      (t) =>
        (t.status === 'Open' || t.status === 'In Progress') &&
        t.assignedTo !== null
    );

    if (!openTickets.length) {
      return res
        .status(404)
        .json({ message: 'No open or in-progress tickets to resolve' });
    }

    const order = { High: 3, Medium: 2, Low: 1 };

    openTickets.sort((a, b) => {
      const pa = order[a.priority] || 1;
      const pb = order[b.priority] || 1;
      if (pa !== pb) return pb - pa;
      return new Date(a.createdAt) - new Date(b.createdAt);
    });

    const ticket = openTickets[0];

    const { data: updated } = await req.ticketClient.put(
      `/tickets/${ticket._id}/status`,
      { status: 'Closed' }
    );

    void req.notificationClient.notifyTicketEvent(
      {
        ticketId: ticket._id,
        message: `Your ticket "${ticket.title}" has been resolved (priority queue)`,
        type: 'resolved',
        recipientRole: 'customer',
        recipientId: ticket.customerId,
        recipientEmail: ticket.customerEmail || undefined,
      },
      'support-service'
    );

    res.json({
      message: 'Resolved highest-priority ticket',
      ticket: updated,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  assignToAgent,
  addResponse,
  resolveTicket,
  resolveNextByPriority,
};
