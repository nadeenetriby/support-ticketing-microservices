import { NavLink } from 'react-router-dom';

const navItems = [
  { path: '/tickets', label: 'Tickets' },
  { path: '/support', label: 'Support' },
  { path: '/notifications', label: 'Notifications' },
  { path: '/reports', label: 'Reports', disabled: true },
];

function DashboardLayout({ children }) {
  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">Support Desk</div>
        <nav className="nav">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
            >
              <span>{item.label}</span>
              {item.disabled ? <span className="coming-soon">Coming Soon</span> : null}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="main-content">{children}</main>
    </div>
  );
}

export default DashboardLayout;
