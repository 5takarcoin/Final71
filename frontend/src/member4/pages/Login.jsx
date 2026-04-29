import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import BASE_URL from '../config';
import { MEMBER4_BASE } from '../basePath';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // Handle Form Submission
  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Send data to your backend controller
      const response = await axios.post(`${BASE_URL}/api/auth/login`, formData);

      // 2. If successful, your controller returns { token, user }
      if (response.data.token) {
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('user', JSON.stringify(response.data.user));
        
        if (response.data.user.role === "employer") {
          navigate(`${MEMBER4_BASE}/employer`);
        } else {
          navigate(`${MEMBER4_BASE}/jobs`); // or wherever applicants go
        }
      }
    } catch (err) {
      // 4. Handle errors (User not found, Invalid credentials, etc.)
      setError(err.response?.data?.message || "Login failed. Please check your credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="layout">
      <header className="hero" style={{ gridTemplateColumns: '1fr', alignItems: 'start' }}>
        <div>
          <p className="eyebrow">Account</p>
          <h1>Login</h1>
          <p>Sign in to access jobs, scheduling, and your profile.</p>
        </div>
      </header>

      {error ? <div className="error">{error}</div> : null}

      <section className="grid one-col feature">
        <article className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <form className="form-grid" onSubmit={handleLogin}>
            <div className="m3-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                required
                value={formData.email}
                onChange={handleChange}
                placeholder="name@company.com"
              />
            </div>

            <div className="m3-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                required
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
              />
            </div>

            <button type="submit" disabled={loading}>
              {loading ? 'Logging in…' : 'Login'}
            </button>
          </form>

          <p className="m3-help" style={{ marginTop: 14, textAlign: 'center' }}>
            Don&apos;t have an account?{' '}
            <Link to={`${MEMBER4_BASE}/signup`} style={{ fontWeight: 800, color: 'var(--ink)' }}>
              Sign up
            </Link>
          </p>
        </article>
      </section>
    </div>
  );
};

export default Login;