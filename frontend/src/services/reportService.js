import { createApiClient } from './http';
import { API } from '../config/api';

const reportApi = createApiClient(API.reporting);

export async function getReportSummary() {
  try {
    const { data } = await reportApi.get('/reports/summary');
    return {
      source: 'api',
      totalTickets: data.summary.totalTickets,
      openTickets: data.summary.openTickets,
      inProgressTickets: data.summary.inProgressTickets,
      closedTickets: data.summary.closedTickets,
      closureRate: data.summary.closureRate,
      averageResponseTime: data.summary.averageResponseTime,
      slaCompliance: data.summary.slaCompliance,
      priorityDistribution: data.distributions.byPriority,
      statusDistribution: data.distributions.byStatus,
    };
  } catch (error) {
    console.error('Failed to fetch report summary:', error);
    return {
      source: 'mock',
      totalTickets: 120,
      openTickets: 44,
      inProgressTickets: 12,
      closedTickets: 76,
      closureRate: '63%',
      averageResponseTime: '2h 30m',
      slaCompliance: '90%',
      priorityDistribution: [
        { priority: 'High', count: 26 },
        { priority: 'Medium', count: 58 },
        { priority: 'Low', count: 36 },
      ],
      statusDistribution: [
        { status: 'Open', count: 44 },
        { status: 'In Progress', count: 12 },
        { status: 'Closed', count: 76 },
      ],
    };
  }
}

export async function getDetailedReport() {
  try {
    const { data } = await reportApi.get('/reports/detailed');
    return {
      source: 'api',
      ...data,
    };
  } catch (error) {
    console.error('Failed to fetch detailed report:', error);
    return {
      source: 'mock',
      totalTickets: 0,
      tickets: [],
      groupedByPriority: {},
      groupedByStatus: {},
    };
  }
}

export async function getPerformanceMetrics() {
  try {
    const { data } = await reportApi.get('/reports/metrics');
    return {
      source: 'api',
      ...data,
    };
  } catch (error) {
    console.error('Failed to fetch performance metrics:', error);
    return {
      source: 'mock',
      avgTicketsPerDay: 4,
      totalByPriority: {
        High: 26,
        Medium: 58,
        Low: 36,
      },
      avgResolutionTimeByPriority: {
        High: '1h 20m',
        Medium: '2h 45m',
        Low: '3h 15m',
      },
      ticketVelocity: {
        Open: 44,
        'In Progress': 12,
        Closed: 76,
      },
    };
  }
}
