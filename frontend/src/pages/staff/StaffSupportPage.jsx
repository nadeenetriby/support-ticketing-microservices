import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import StatusBadge from '../../components/StatusBadge';
import { getTickets, updateTicketPriority } from '../../services/ticketService';
import { addTicketResponse, assignTicket, resolveNextTicket, resolveTicket } from '../../services/supportService';
import { getApiErrorMessage } from '../../services/http';

function StaffSupportPage() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [assignForm, setAssignForm] = useState({ ticketId: '', assignedTo: '' });
  const [responseForm, setResponseForm] = useState({ ticketId: '', message: '', agentId: '' });
  const [resolveId, setResolveId] = useState('');

  const fetchTickets = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getTickets();
      setTickets(data);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load support ticket data'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTickets();
  }, []);

  const onAssign = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await assignTicket(assignForm.ticketId, assignForm.assignedTo);
      setAssignForm({ ticketId: '', assignedTo: '' });
      setSuccess('Ticket assigned successfully');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to assign ticket'));
    }
  };

  const onRespond = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await addTicketResponse(responseForm.ticketId, {
        message: responseForm.message,
        agentId: responseForm.agentId || undefined,
      });
      setResponseForm({ ticketId: '', message: '', agentId: '' });
      setSuccess('Response added successfully');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to add response'));
    }
  };

  const onResolve = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await resolveTicket(resolveId);
      setResolveId('');
      setSuccess('Ticket resolved');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to resolve ticket'));
    }
  };

  const onSetPriority = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await updateTicketPriority(priorityForm.ticketId, priorityForm.priority);
      setPriorityForm({ ticketId: '', priority: 'Medium' });
      setSuccess('Ticket priority updated');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to update priority'));
    }
  };

  const onResolveNext = async () => {
    setError('');
    setSuccess('');
    try {
      const data = await resolveNextTicket();
      setSuccess(data?.message || 'Resolved highest-priority ticket');
      await fetchTickets();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to resolve next ticket'));
    }
  };

  return (
    <section>
      <PageHeader
        title="Support Operations"
        subtitle="Assign, respond, and resolve tickets from support service."
      />
      {error ? <ErrorState message={error} /> : null}
      {success ? <div className="state-box success-box">{success}</div> : null}

      <div className="grid-two">
        <article className="card">
          <h2>Assign Ticket</h2>
          <form className="form-grid" onSubmit={onAssign}>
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
                    {t.title}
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
                placeholder="Agent name or id"
              />
            </label>
            <button type="submit">Assign</button>
          </form>
        </article>

        <article className="card">
          <h2>Set priority</h2>
          <form className="form-grid" onSubmit={onSetPriority}>
            <label>
              Ticket
              <select
                required
                value={priorityForm.ticketId}
                onChange={(e) => setPriorityForm((p) => ({ ...p, ticketId: e.target.value }))}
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
              Priority
              <select
                value={priorityForm.priority}
                onChange={(e) => setPriorityForm((p) => ({ ...p, priority: e.target.value }))}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </label>
            <button type="submit">Update priority</button>
          </form>
        </article>

        <article className="card">
          <h2>Add Reply</h2>
          <form className="form-grid" onSubmit={onRespond}>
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
              />
            </label>
            <label className="full-width">
              Reply Message
              <textarea
                rows={3}
                required
                value={responseForm.message}
                onChange={(e) => setResponseForm((p) => ({ ...p, message: e.target.value }))}
              />
            </label>
            <button type="submit">Submit Reply</button>
          </form>
        </article>
      </div>

      <div className="grid-two">
        <article className="card">
          <h2>Resolve Specific Ticket</h2>
          <form className="form-grid" onSubmit={onResolve}>
            <label>
              Ticket
              <select required value={resolveId} onChange={(e) => setResolveId(e.target.value)}>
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
          <p className="muted">Resolve next highest-priority assigned ticket.</p>
          <button onClick={onResolveNext}>Resolve Next</button>
        </article>
      </div>

      <article className="card">
        <h2>Assignment Status</h2>
        {loading ? (
          <LoadingState label="Loading support queue..." />
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Title</th>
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

export default StaffSupportPage;
