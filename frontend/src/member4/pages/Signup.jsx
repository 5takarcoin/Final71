import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import BASE_URL from '../config';
import { MEMBER4_BASE } from '../basePath';

const Signup = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const navigate = useNavigate();

  // Update state as user types
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post(`${BASE_URL}/api/auth/signup`, formData);
      
      if (response.status === 201) {
        navigate('/login');
      }
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong");
    }
  };

  return (
    <div className="layout">
      <header className="hero" style={{ gridTemplateColumns: '1fr', alignItems: 'start' }}>
        <div>
          <p className="eyebrow">Account</p>
          <h1>Create account</h1>
          <p>Register to apply, bookmark, and get AI recommendations.</p>
        </div>
      </header>

      {error ? <div className="error">{error}</div> : null}

      <section className="grid one-col feature">
        <article className="card" style={{ maxWidth: 520, margin: '0 auto' }}>
          <form className="form-grid" onSubmit={handleRegister}>
            <div className="m3-field">
              <label>Full name</label>
              <input
                type="text"
                name="name"
                required
                placeholder="John Doe"
                onChange={handleChange}
              />
            </div>

            <div className="m3-field">
              <label>Email</label>
              <input
                type="email"
                name="email"
                required
                placeholder="name@company.com"
                onChange={handleChange}
              />
            </div>

            <div className="m3-field">
              <label>Password</label>
              <input
                type="password"
                name="password"
                required
                placeholder="••••••••"
                onChange={handleChange}
              />
            </div>

            <button type="submit">Sign up</button>
          </form>

          <p className="m3-help" style={{ marginTop: 14, textAlign: 'center' }}>
            Already have an account?{' '}
            <Link to={`${MEMBER4_BASE}/login`} style={{ fontWeight: 800, color: 'var(--ink)' }}>
              Log in
            </Link>
          </p>
        </article>
      </section>
    </div>
  );
};

export default Signup;