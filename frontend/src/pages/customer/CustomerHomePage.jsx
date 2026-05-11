import { useCallback, useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import StatusBadge from '../../components/StatusBadge';
import TicketTable from '../../components/TicketTable';
import { createTicket, getTickets } from '../../services/ticketService';
import { getNotificationsForViewer } from '../../services/notificationService';
import { getApiErrorMessage } from '../../services/http';
import { useAuth } from '../../context/AuthContext';

const initialForm = { title: '', description: '' };

function CustomerHomePage() {
  const { session } = useAuth();
  const [tickets, setTickets] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(true);
  const [notifLoading, setNotifLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setNotifLoading(true);
    setError('');
    try {
      const [ticketData, notifData] = await Promise.all([
        getTickets(),
        getNotificationsForViewer({
          viewerRole: session?.role,
          viewerUserId: session?.userId,
          viewerEmail: session?.email,
        }),
      ]);
      setTickets(ticketData);
      setNotifications(notifData);
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to load dashboard'));
    } finally {
      setLoading(false);
      setNotifLoading(false);
    }
  }, [session?.role, session?.userId, session?.email]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      await createTicket({
        ...form,
        customerId: session?.userId,
        customerEmail: session?.email,
      });
      setForm(initialForm);
      await loadDashboard();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Failed to create ticket'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section>
      <PageHeader
        title="Customer Dashboard"
        subtitle="Create a ticket, view only your requests, and see status updates."
      />
      {error ? <ErrorState message={error} /> : null}

      <div className="card">
        <h2>Create Ticket</h2>
        <form className="form-grid" onSubmit={handleSubmit}>
          <label>
            Title
            <input
              required
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </label>
          <label className="full-width">
            Description
            <textarea
              rows={4}
              value={form.description}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
            />
          </label>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Creating...' : 'Create Ticket'}
          </button>
        </form>
      </div>

      <div className="card">
        <h2>My Tickets</h2>
        {loading ? (
          <LoadingState label="Loading your tickets..." />
        ) : (
          <TicketTable tickets={tickets} />
        )}
      </div>

      <div className="card">
        <h2>Status &amp; Notifications</h2>
        <p className="muted">Updates for your account (assignments, resolutions).</p>
        {notifLoading ? (
          <LoadingState label="Loading updates..." />
        ) : notifications.length === 0 ? (
          <div className="state-box">No notifications yet.</div>
        ) : (
          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Type</th>
                  <th>Message</th>
                  <th>Ticket ID</th>
                  <th>Time</th>
                </tr>
              </thead>
              <tbody>
                {notifications.map((n) => (
                  <tr key={n.id}>
                    <td>
                      <StatusBadge value={n.type} />
                    </td>
                    <td>{n.message}</td>
                    <td>{n.ticketId}</td>
                    <td>
                      {new Date(n.timestamp || n.createdAt).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
}

export default CustomerHomePage;
