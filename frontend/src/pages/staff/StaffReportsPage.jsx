import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { getReportSummary } from '../../services/reportService';
import { getApiErrorMessage } from '../../services/http';

function StaffReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getReportSummary();
        setReport(data);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load reporting data'));
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, []);

  return (
    <section>
      <PageHeader
        title="Reporting Dashboard"
        subtitle="Reporting module designed for future reporting microservice integration."
      />
      {error ? <ErrorState message={error} /> : null}
      {loading ? (
        <LoadingState label="Loading report metrics..." />
      ) : (
        <>
          <div className="state-box">
            Data source: <strong>{report.source === 'api' ? 'Ticket Service API' : 'Mock fallback'}</strong>
          </div>
          <div className="metric-grid">
            <article className="metric-card">
              <h3>Total Tickets</h3>
              <p>{report.totalTickets}</p>
            </article>
            <article className="metric-card">
              <h3>Open Tickets</h3>
              <p>{report.openTickets}</p>
            </article>
            <article className="metric-card">
              <h3>Closed Tickets</h3>
              <p>{report.closedTickets}</p>
            </article>
            <article className="metric-card">
              <h3>Closure Rate</h3>
              <p>{report.closureRate}</p>
            </article>
            <article className="metric-card">
              <h3>Avg Response Time</h3>
              <p>{report.averageResponseTime}</p>
            </article>
            <article className="metric-card">
              <h3>SLA Compliance</h3>
              <p>{report.slaCompliance}</p>
            </article>
          </div>

          <article className="card">
            <h2>Priority Distribution</h2>
            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>Priority</th>
                    <th>Ticket Count</th>
                  </tr>
                </thead>
                <tbody>
                  {report.priorityDistribution.map((item) => (
                    <tr key={item.priority}>
                      <td>{item.priority}</td>
                      <td>{item.count}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </article>
        </>
      )}
    </section>
  );
}

export default StaffReportsPage;
