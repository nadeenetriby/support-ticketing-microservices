import StatusBadge from './StatusBadge';

function TicketTable({ tickets }) {
  if (!tickets.length) {
    return <div className="state-box">No tickets available yet.</div>;
  }

  return (
    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Priority</th>
            <th>Status</th>
            <th>Assigned To</th>
            <th>Created</th>
          </tr>
        </thead>
        <tbody>
          {tickets.map((ticket) => (
            <tr key={ticket._id}>
              <td>
                <strong>{ticket.title}</strong>
                <p className="cell-secondary">{ticket.description || 'No description'}</p>
                {ticket.staffReplies?.length ? (
                  <div className="cell-secondary">
                    <strong>Staff replies</strong>
                    <ul className="staff-reply-list">
                      {ticket.staffReplies.map((r) => (
                        <li key={r._id}>
                          {r.message}
                          <span className="muted">
                            {' '}
                            — {new Date(r.recordedAt).toLocaleString()}
                            {r.agentId ? ` (${r.agentId})` : ''}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </td>
              <td>{ticket.priority}</td>
              <td>
                <StatusBadge value={ticket.status} />
              </td>
              <td>{ticket.assignedTo || 'Unassigned'}</td>
              <td>{new Date(ticket.createdAt).toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default TicketTable;
