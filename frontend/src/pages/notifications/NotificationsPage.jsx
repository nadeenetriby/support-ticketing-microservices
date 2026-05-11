import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import StatusBadge from '../../components/StatusBadge';
import { getNotifications } from '../../services/notificationService';
import { getApiErrorMessage } from '../../services/http';

function NotificationsPage() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getNotifications();
        setNotifications(data);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load notifications'));
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, []);

  return (
    <section>
      <PageHeader
        title="Notifications"
        subtitle="Live notification feed from the notification service."
      />

      {error ? <ErrorState message={error} /> : null}
      {loading ? (
        <LoadingState label="Loading notifications..." />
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
                <th>Created At</th>
              </tr>
            </thead>
            <tbody>
              {notifications.map((entry) => (
                <tr key={entry.id}>
                  <td>
                    <StatusBadge value={entry.type} />
                  </td>
                  <td>{entry.message}</td>
                  <td>{entry.ticketId}</td>
                  <td>{new Date(entry.createdAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default NotificationsPage;
