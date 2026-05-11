import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import TicketTable from '../../components/TicketTable';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import { getTickets } from '../../services/ticketService';
import { getApiErrorMessage } from '../../services/http';

function StaffTicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchTickets = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getTickets();
        setTickets(data);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load tickets'));
      } finally {
        setLoading(false);
      }
    };
    fetchTickets();
  }, []);

  return (
    <section>
      <PageHeader
        title="All Tickets"
        subtitle="Staff-level view across all customer tickets and statuses."
      />
      {error ? <ErrorState message={error} /> : null}
      {loading ? <LoadingState label="Loading all tickets..." /> : <TicketTable tickets={tickets} />}
    </section>
  );
}

export default StaffTicketsPage;
