import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import TicketTable from '../../components/TicketTable';
import { createTicket, getTickets } from '../../services/ticketService';
import { getApiErrorMessage } from '../../services/http';

const initialForm = {
  title: '',
  description: '',
};

function TicketsPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState(initialForm);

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

  useEffect(() => {
    fetchTickets();
  }, []);

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createTicket(form);
      setForm(initialForm);
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create ticket'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <PageHeader
        title="Ticket Management"
        subtitle="Create, track, and monitor customer support tickets."
      />

      <div className="card">
        <h2>Create Ticket</h2>
        <form onSubmit={onSubmit} className="form-grid">
          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Enter issue title"
            />
          </label>
          <label className="full-width">
            Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe the customer issue"
            />
          </label>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Ticket'}
          </button>
        </form>
      </div>

      {error ? <ErrorState message={error} /> : null}
      {loading ? <LoadingState label="Loading tickets..." /> : <TicketTable tickets={tickets} />}
    </section>
  );
}

export default TicketsPage;
