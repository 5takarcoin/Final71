import { NavLink, useNavigate } from 'react-router-dom';
import { MEMBER4_BASE } from '../basePath';

export default function Navbar() {
  const navigate = useNavigate();
  const user =
    (() => {
      try {
        const raw = localStorage.getItem('auth_user') || localStorage.getItem('user');
        return raw ? JSON.parse(raw) : null;
      } catch {
        return null;
      }
    })() || null;

  const isLoggedIn = Boolean(localStorage.getItem('auth_token') || user);

  const displayName = user?.fullName || user?.name || 'Guest';
  const userName = encodeURIComponent(displayName);
  const isAdmin = user?.role === 'admin';
  const isEmployer = user?.role === 'employer';
  const employerVisible = isAdmin || isEmployer;

  return (
    <div className="layout app-topnav">
      <div className="app-brand">
        <button
          type="button"
          className="app-brand-btn"
          onClick={() => navigate('/')}
          aria-label="Go to Control Center"
        >
          Control Center
        </button>
      </div>

      <nav className="tabs app-tabs" aria-label="App navigation">
        <NavLink
          to="/"
          className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
          end
        >
          Control Center
        </NavLink>
        <NavLink
          to={`${MEMBER4_BASE}/jobs`}
          className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
        >
          Jobs
        </NavLink>
        <NavLink
          to={`${MEMBER4_BASE}/schedule`}
          className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
        >
          Schedule
        </NavLink>
        <NavLink
          to={`${MEMBER4_BASE}/recommendations`}
          className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
        >
          AI Recommendations
        </NavLink>
        <NavLink
          to={`${MEMBER4_BASE}/profile`}
          className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
        >
          Profile
        </NavLink>
        {employerVisible ? (
          <NavLink
            to={`${MEMBER4_BASE}/employer`}
            className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
          >
            Employer
          </NavLink>
        ) : null}
      </nav>

      <div className="app-user">
        {isLoggedIn ? (
          <>
            <div className="app-user-meta">
              <strong>{displayName}</strong>
              <span>{user?.email || (isAdmin ? 'Admin' : 'User')}</span>
            </div>
            <button
              type="button"
              className="secondary"
              onClick={() => {
                localStorage.removeItem('auth_token');
                localStorage.removeItem('auth_user');
                localStorage.removeItem('user');
                navigate(`${MEMBER4_BASE}/login`);
              }}
            >
              Logout
            </button>
            <NavLink to={`${MEMBER4_BASE}/profile`} className="app-avatar">
              <img
                src={`https://ui-avatars.com/api/?name=${userName}&background=random&color=fff`}
                alt="User Avatar"
              />
            </NavLink>
          </>
        ) : (
          <div className="action-row">
            <NavLink
              to={`${MEMBER4_BASE}/login`}
              className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
            >
              Login
            </NavLink>
            <NavLink
              to={`${MEMBER4_BASE}/signup`}
              className={({ isActive }) => `tablink ${isActive ? 'active' : ''}`}
            >
              Signup
            </NavLink>
          </div>
        )}
      </div>
    </div>
  );
}