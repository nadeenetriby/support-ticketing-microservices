import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import StatusBadge from '../../components/StatusBadge';
import { getTickets } from '../../services/ticketService';
import {
  addTicketResponse,
  assignTicket,
  resolveNextTicket,
  resolveTicket,
} from '../../services/supportService';
import { getApiErrorMessage } from '../../services/http';

function SupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [assignForm, setAssignForm] = useState({ ticketId: '', assignedTo: '' });
  const [responseForm, setResponseForm] = useState({ ticketId: '', message: '', agentId: '' });
  const [resolveTicketId, setResolveTicketId] = useState('');

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTickets();
      setTickets(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load tickets for support actions'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const handleAssign = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      const data = await assignTicket(assignForm.ticketId, assignForm.assignedTo);
      setSuccess(`Ticket assigned to ${data.assignedTo}`);
      setAssignForm({ ticketId: '', assignedTo: '' });
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to assign ticket'));
    }
  };

  const handleResponse = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await addTicketResponse(responseForm.ticketId, {
        message: responseForm.message,
        agentId: responseForm.agentId || undefined,
      });
      setSuccess('Response added successfully');
      setResponseForm({ ticketId: '', message: '', agentId: '' });
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add ticket response'));
    }
  };

  const handleResolveTicket = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');
    try {
      await resolveTicket(resolveTicketId);
      setSuccess('Ticket resolved successfully');
      setResolveTicketId('');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to resolve ticket'));
    }
  };

  const handleResolveNext = async () => {
    setError('');
    setSuccess('');
    try {
      const data = await resolveNextTicket();
      setSuccess(data?.message || 'Resolved next highest-priority ticket');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to resolve next ticket'));
    }
  };

  return (
    <section>
      <PageHeader
        title="Support Operations"
        subtitle="Assign tickets, respond to customers, and resolve pending issues."
      />

      {error ? <ErrorState message={error} /> : null}
      {success ? <div className="state-box success-box">{success}</div> : null}

      <div className="grid-two">
        <article className="card">
          <h2>Assign Ticket</h2>
          <form onSubmit={handleAssign} className="form-grid">
            <label>
              Ticket
              <select
                required
                value={assignForm.ticketId}
                onChange={(e) => setAssignForm((p) => ({ ...p, ticketId: e.target.value }))}
              >
                <option value="">Select ticket</option>
                {tickets.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title} ({t.priority})
                  </option>
                ))}
              </select>
            </label>
            <label>
              Agent
              <input
                required
                value={assignForm.assignedTo}
                onChange={(e) => setAssignForm((p) => ({ ...p, assignedTo: e.target.value }))}
                placeholder="Agent name or ID"
              />
            </label>
            <button type="submit">Assign</button>
          </form>
        </article>

        <article className="card">
          <h2>Add Response</h2>
          <form onSubmit={handleResponse} className="form-grid">
            <label>
              Ticket
              <select
                required
                value={responseForm.ticketId}
                onChange={(e) => setResponseForm((p) => ({ ...p, ticketId: e.target.value }))}
              >
                <option value="">Select ticket</option>
                {tickets.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Agent ID (optional)
              <input
                value={responseForm.agentId}
                onChange={(e) => setResponseForm((p) => ({ ...p, agentId: e.target.value }))}
                placeholder="e.g. agt-1002"
              />
            </label>
            <label className="full-width">
              Message
              <textarea
                required
                rows={3}
                value={responseForm.message}
                onChange={(e) => setResponseForm((p) => ({ ...p, message: e.target.value }))}
                placeholder="Write support response"
              />
            </label>
            <button type="submit">Submit Response</button>
          </form>
        </article>
      </div>

      <div className="grid-two">
        <article className="card">
          <h2>Resolve Specific Ticket</h2>
          <form onSubmit={handleResolveTicket} className="form-grid">
            <label>
              Ticket
              <select
                required
                value={resolveTicketId}
                onChange={(e) => setResolveTicketId(e.target.value)}
              >
                <option value="">Select ticket</option>
                {tickets.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.title} ({t.status})
                  </option>
                ))}
              </select>
            </label>
            <button type="submit">Resolve Ticket</button>
          </form>
        </article>

        <article className="card">
          <h2>Resolve Highest Priority</h2>
          <p className="muted">
            Uses support endpoint to resolve the highest-priority assigned open ticket.
          </p>
          <button onClick={handleResolveNext}>Resolve Next by Priority</button>
        </article>
      </div>

      <article className="card">
        <h2>Current Assignment Status</h2>
        {loading ? (
          <LoadingState label="Loading support data..." />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Assigned To</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket._id}>
                    <td>{ticket.title}</td>
                    <td>
                      <StatusBadge value={ticket.status} />
                    </td>
                    <td>{ticket.priority}</td>
                    <td>{ticket.assignedTo || 'Unassigned'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </article>
    </section>
  );
}

export default SupportPage;
