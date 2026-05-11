const PRIORITY_ORDER = ['High', 'Medium', 'Low'];
const STATUS_ORDER = ['Open', 'In Progress', 'Closed'];

function calculateResponseTime(createdAt, updatedAt) {
  if (!updatedAt) return null;
  const diffMs = new Date(updatedAt) - new Date(createdAt);
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  return { hours, minutes, ms: diffMs };
}

function formatTime(hours, minutes) {
  return `${hours}h ${minutes}m`;
}

async function getSummary(req, res, next) {
  try {
    const tickets = await req.ticketClient.getTickets();

    const total = tickets.length;
    const open = tickets.filter((t) => t.status === 'Open').length;
    const inProgress = tickets.filter((t) => t.status === 'In Progress').length;
    const closed = tickets.filter((t) => t.status === 'Closed').length;

    // Calculate average response time for closed tickets
    const closedTickets = tickets.filter((t) => t.status === 'Closed');
    const responseTimes = closedTickets
      .map((t) => calculateResponseTime(t.createdAt, t.updatedAt))
      .filter((rt) => rt !== null);
    const avgResponseMs =
      responseTimes.length > 0
        ? responseTimes.reduce((sum, rt) => sum + rt.ms, 0) / responseTimes.length
        : 0;
    const avgResponseHours = Math.floor(avgResponseMs / (1000 * 60 * 60));
    const avgResponseMinutes = Math.floor(
      (avgResponseMs % (1000 * 60 * 60)) / (1000 * 60)
    );
    const averageResponseTime = formatTime(avgResponseHours, avgResponseMinutes);

    // Priority distribution
    const priorityDistribution = PRIORITY_ORDER.map((priority) => ({
      priority,
      count: tickets.filter((t) => t.priority === priority).length,
    }));

    // Status distribution
    const statusDistribution = STATUS_ORDER.map((status) => ({
      status,
      count: tickets.filter((t) => t.status === status).length,
    }));

    // Calculate closure rate
    const closureRate = total > 0 ? Math.round((closed / total) * 100) : 0;

    // SLA Compliance (assuming SLA is response within 4 hours)
    const SLA_THRESHOLD_MS = 4 * 60 * 60 * 1000;
    const compliantTickets = responseTimes.filter((rt) => rt.ms <= SLA_THRESHOLD_MS)
      .length;
    const slaCompliance =
      responseTimes.length > 0
        ? Math.round((compliantTickets / responseTimes.length) * 100)
        : 0;

    res.json({
      summary: {
        totalTickets: total,
        openTickets: open,
        inProgressTickets: inProgress,
        closedTickets: closed,
        closureRate: `${closureRate}%`,
        averageResponseTime,
        slaCompliance: `${slaCompliance}%`,
      },
      distributions: {
        byPriority: priorityDistribution,
        byStatus: statusDistribution,
      },
    });
  } catch (err) {
    next(err);
  }
}

async function getDetailedReport(req, res, next) {
  try {
    const tickets = await req.ticketClient.getTickets();

    const detailedTickets = tickets.map((ticket) => {
      const responseTime = calculateResponseTime(ticket.createdAt, ticket.updatedAt);
      return {
        ...ticket,
        responseTime: responseTime
          ? {
              hours: responseTime.hours,
              minutes: responseTime.minutes,
              formatted: formatTime(responseTime.hours, responseTime.minutes),
              milliseconds: responseTime.ms,
            }
          : null,
        daysOpen: Math.floor(
          (new Date() - new Date(ticket.createdAt)) / (1000 * 60 * 60 * 24)
        ),
      };
    });

    // Group by priority
    const byPriority = {};
    PRIORITY_ORDER.forEach((p) => {
      byPriority[p] = detailedTickets.filter((t) => t.priority === p);
    });

    // Group by status
    const byStatus = {};
    STATUS_ORDER.forEach((s) => {
      byStatus[s] = detailedTickets.filter((t) => t.status === s);
    });

    res.json({
      totalTickets: detailedTickets.length,
      tickets: detailedTickets,
      groupedByPriority: byPriority,
      groupedByStatus: byStatus,
    });
  } catch (err) {
    next(err);
  }
}

async function getPerformanceMetrics(req, res, next) {
  try {
    const tickets = await req.ticketClient.getTickets();

    // Calculate various metrics
    const metrics = {
      avgTicketsPerDay: Math.round(tickets.length / 30), // Assuming 30 days
      totalByPriority: {},
      avgResolutionTimeByPriority: {},
      ticketVelocity: {},
    };

    // By Priority
    PRIORITY_ORDER.forEach((priority) => {
      const priorityTickets = tickets.filter((t) => t.priority === priority);
      metrics.totalByPriority[priority] = priorityTickets.length;

      const responseTimes = priorityTickets
        .filter((t) => t.status === 'Closed')
        .map((t) => calculateResponseTime(t.createdAt, t.updatedAt))
        .filter((rt) => rt !== null);

      if (responseTimes.length > 0) {
        const avgMs =
          responseTimes.reduce((sum, rt) => sum + rt.ms, 0) / responseTimes.length;
        const hours = Math.floor(avgMs / (1000 * 60 * 60));
        const minutes = Math.floor((avgMs % (1000 * 60 * 60)) / (1000 * 60));
        metrics.avgResolutionTimeByPriority[priority] = formatTime(hours, minutes);
      } else {
        metrics.avgResolutionTimeByPriority[priority] = 'N/A';
      }
    });

    // Ticket velocity by status
    STATUS_ORDER.forEach((status) => {
      metrics.ticketVelocity[status] = tickets.filter((t) => t.status === status)
        .length;
    });

    res.json(metrics);
  } catch (err) {
    next(err);
  }
}

module.exports = { getSummary, getDetailedReport, getPerformanceMetrics };
