import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { getTickets } from '../../services/ticketService';
import { getApiErrorMessage } from '../../services/http';

function StaffHomePage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      setLoading(true);
      setError('');
      try {
        const tickets = await getTickets();
        const open = tickets.filter((t) => t.status !== 'Closed').length;
        const closed = tickets.filter((t) => t.status === 'Closed').length;
        const assigned = tickets.filter((t) => Boolean(t.assignedTo)).length;
        setSummary({
          total: tickets.length,
          open,
          closed,
          assigned,
        });
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load dashboard summary'));
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, []);

  return (
    <section>
      <PageHeader title="Staff Dashboard" subtitle="Operations overview for support team." />
      {error ? <ErrorState message={error} /> : null}
      {loading ? (
        <LoadingState label="Loading dashboard..." />
      ) : (
        <div className="metric-grid">
          <article className="metric-card">
            <h3>Total Tickets</h3>
            <p>{summary.total}</p>
          </article>
          <article className="metric-card">
            <h3>Open / In Progress</h3>
            <p>{summary.open}</p>
          </article>
          <article className="metric-card">
            <h3>Closed Tickets</h3>
            <p>{summary.closed}</p>
          </article>
          <article className="metric-card">
            <h3>Assigned Tickets</h3>
            <p>{summary.assigned}</p>
          </article>
        </div>
      )}
    </section>
  );
}

export default StaffHomePage;
