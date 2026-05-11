import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { isStaffRole, ROLES } from '../auth/roles';
import { useAuth } from '../context/AuthContext';

function LoginPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState(ROLES.CUSTOMER);
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const onSubmit = (event) => {
    event.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }
    if (!email.trim()) {
      setError('Email is required');
      return;
    }
    setError('');
    login({ name, email, role, rememberMe });
    navigate(isStaffRole(role) ? '/staff' : '/customer', { replace: true });
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={onSubmit}>
        <h1>Customer Support Ticketing System</h1>
        <p>Sign in to continue</p>
        <label>
          Name
          <input
            placeholder="Your display name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
          />
        </label>
        <label>
          Email
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
          />
        </label>
        <label>
          Role
          <select value={role} onChange={(e) => setRole(e.target.value)}>
            <option value={ROLES.CUSTOMER}>Customer</option>
            <option value={ROLES.STAFF}>Staff</option>
          </select>
        </label>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />
          Keep me signed in (localStorage). Uncheck to use session only.
        </label>
        {error ? <div className="state-box error-box">{error}</div> : null}
        <button type="submit">Login</button>
      </form>
    </div>
  );
}

export default LoginPage;
