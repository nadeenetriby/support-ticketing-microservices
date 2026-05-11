import { NavLink, useNavigate } from 'react-router-dom';
import { isStaffRole } from '../auth/roles';
import { useAuth } from '../context/AuthContext';

const customerNav = [{ to: '/customer', label: 'Dashboard' }];

const staffNav = [
  { to: '/staff', label: 'Dashboard' },
  { to: '/staff/tickets', label: 'All Tickets' },
  { to: '/staff/support', label: 'Support Ops' },
  { to: '/staff/notifications', label: 'Notifications' },
  { to: '/staff/reports', label: 'Reports' },
];

function AppLayout({ children }) {
  const { role, session, logout } = useAuth();
  const navigate = useNavigate();
  const navItems = isStaffRole(role) ? staffNav : customerNav;

  const handleLogout = () => {
    logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">Support Desk</div>
        <div className="sidebar-subtitle">
          {isStaffRole(role) ? 'Staff Portal' : 'Customer Portal'}
        </div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="session-box">
          <p>{session?.name}</p>
          <small>
            {session?.role} · {session?.email}
          </small>
          <button className="secondary-btn" onClick={handleLogout}>
            Logout
          </button>
        </div>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}

export default AppLayout;
