import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import { getReportSummary, getPerformanceMetrics } from '../../services/reportService';

function ReportingPage() {
  const [summary, setSummary] = useState(null);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function fetchReportData() {
      try {
        setLoading(true);
        setError(null);
        const summaryData = await getReportSummary();
        const metricsData = await getPerformanceMetrics();
        setSummary(summaryData);
        setMetrics(metricsData);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchReportData();
  }, []);

  if (loading) {
    return (
      <section>
        <PageHeader title="Reporting Dashboard" subtitle="Loading report data..." />
        <p>Loading...</p>
      </section>
    );
  }

  if (error) {
    return (
      <section>
        <PageHeader title="Reporting Dashboard" subtitle="Error loading report data" />
        <div className="card" style={{ borderColor: '#e74c3c' }}>
          <h3>Error</h3>
          <p>{error}</p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <PageHeader
        title="Reporting Dashboard"
        subtitle={`Data source: ${summary?.source === 'api' ? 'Live API' : 'Mock Data'}`}
      />

      <div className="metric-grid">
        <article className="metric-card">
          <h3>Total Tickets</h3>
          <p>{summary?.totalTickets || 0}</p>
        </article>
        <article className="metric-card">
          <h3>Open Tickets</h3>
          <p>{summary?.openTickets || 0}</p>
        </article>
        <article className="metric-card">
          <h3>In Progress</h3>
          <p>{summary?.inProgressTickets || 0}</p>
        </article>
        <article className="metric-card">
          <h3>Closed Tickets</h3>
          <p>{summary?.closedTickets || 0}</p>
        </article>
        <article className="metric-card">
          <h3>Closure Rate</h3>
          <p>{summary?.closureRate || '0%'}</p>
        </article>
        <article className="metric-card">
          <h3>Avg Response Time</h3>
          <p>{summary?.averageResponseTime || 'N/A'}</p>
        </article>
        <article className="metric-card">
          <h3>SLA Compliance</h3>
          <p>{summary?.slaCompliance || '0%'}</p>
        </article>
      </div>

      {summary?.priorityDistribution && (
        <div className="card">
          <h2>Tickets by Priority</h2>
          <ul>
            {summary.priorityDistribution.map((item) => (
              <li key={item.priority}>
                <strong>{item.priority}:</strong> {item.count} tickets
              </li>
            ))}
          </ul>
        </div>
      )}

      {summary?.statusDistribution && (
        <div className="card">
          <h2>Tickets by Status</h2>
          <ul>
            {summary.statusDistribution.map((item) => (
              <li key={item.status}>
                <strong>{item.status}:</strong> {item.count} tickets
              </li>
            ))}
          </ul>
        </div>
      )}

      {metrics && (
        <div className="card">
          <h2>Performance Metrics</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <h3>By Priority</h3>
              {metrics.avgResolutionTimeByPriority && (
                <ul>
                  {Object.entries(metrics.avgResolutionTimeByPriority).map(
                    ([priority, time]) => (
                      <li key={priority}>
                        <strong>{priority}:</strong> {time}
                      </li>
                    )
                  )}
                </ul>
              )}
            </div>
            <div>
              <h3>Additional Metrics</h3>
              <ul>
                <li>
                  <strong>Avg Tickets/Day:</strong> {metrics.avgTicketsPerDay || 'N/A'}
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

export default ReportingPage;
