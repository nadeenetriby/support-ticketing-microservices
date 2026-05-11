const statusClassMap = {
  Open: 'badge-open',
  'In Progress': 'badge-progress',
  Closed: 'badge-closed',
  created: 'badge-open',
  assigned: 'badge-progress',
  resolved: 'badge-closed',
};

function StatusBadge({ value }) {
  return <span className={`badge ${statusClassMap[value] || ''}`}>{value}</span>;
}

export default StatusBadge;
