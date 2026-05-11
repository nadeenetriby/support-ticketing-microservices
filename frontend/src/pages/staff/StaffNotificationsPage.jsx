import { useEffect, useState } from 'react';
import PageHeader from '../../components/PageHeader';
import LoadingState from '../../components/LoadingState';
import ErrorState from '../../components/ErrorState';
import StatusBadge from '../../components/StatusBadge';
import { getNotificationsForViewer } from '../../services/notificationService';
import { getApiErrorMessage } from '../../services/http';
import { useAuth } from '../../context/AuthContext';

function StaffNotificationsPage() {
  const { session } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchNotifications = async () => {
      setLoading(true);
      setError('');
      try {
        const data = await getNotificationsForViewer({
          viewerRole: session?.role,
          viewerUserId: session?.userId,
          viewerEmail: session?.email,
        });
        setNotifications(data);
      } catch (err) {
        setError(getApiErrorMessage(err, 'Failed to load notifications'));
      } finally {
        setLoading(false);
      }
    };

    fetchNotifications();
  }, [session?.role, session?.userId, session?.email]);

  return (
    <section>
      <PageHeader
        title="Team Notifications"
        subtitle="New tickets and other staff-targeted events from the notification service."
      />

      {error ? <ErrorState message={error} /> : null}
      {loading ? (
        <LoadingState label="Loading notifications..." />
      ) : notifications.length === 0 ? (
        <div className="state-box">No staff notifications yet.</div>
      ) : (
        <div className="table-wrapper">
          <table className="table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Message</th>
                <th>Ticket ID</th>
                <th>Recipient</th>
                <th>Time</th>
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
                  <td>
                    {entry.recipientRole}
                    {entry.recipientId ? ` · ${entry.recipientId}` : ''}
                  </td>
                  <td>
                    {new Date(entry.timestamp || entry.createdAt).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}

export default StaffNotificationsPage;
