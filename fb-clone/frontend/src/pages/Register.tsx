import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Register = () => {
  const [form, setForm] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', fontSize: '15px',
    border: '1px solid var(--fb-border)', borderRadius: '6px',
    marginBottom: '8px', outline: 'none', background: '#f5f6f7',
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--fb-gray)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
    }}>
      <div style={{ width: '432px' }}>
        <div className="card" style={{ padding: '24px' }}>
          <div style={{ textAlign: 'center', marginBottom: '20px' }}>
            <div style={{ color: 'var(--fb-blue)', fontSize: '40px', fontWeight: 700 }}>facebook</div>
            <h2 style={{ fontSize: '24px', fontWeight: 600, margin: '8px 0 4px' }}>Create a new account</h2>
            <p style={{ color: 'var(--fb-text-secondary)', fontSize: '14px' }}>It's quick and easy.</p>
          </div>
          <hr style={{ borderColor: 'var(--fb-border)', marginBottom: '16px' }} />

          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ background: '#ffeaea', color: '#c00', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '14px' }}>
                {error}
              </div>
            )}
            <div style={{ display: 'flex', gap: '8px' }}>
              <input
                type="text"
                name="firstName"
                placeholder="First name"
                value={form.firstName}
                onChange={handleChange}
                required
                style={{ ...inputStyle, width: '50%' }}
              />
              <input
                type="text"
                name="lastName"
                placeholder="Last name"
                value={form.lastName}
                onChange={handleChange}
                required
                style={{ ...inputStyle, width: '50%' }}
              />
            </div>
            <input
              type="email"
              name="email"
              placeholder="Email address"
              value={form.email}
              onChange={handleChange}
              required
              style={inputStyle}
            />
            <input
              type="password"
              name="password"
              placeholder="New password"
              value={form.password}
              onChange={handleChange}
              required
              minLength={6}
              style={inputStyle}
            />
            <p style={{ fontSize: '11px', color: 'var(--fb-text-secondary)', marginBottom: '16px' }}>
              By clicking Sign Up, you agree to our <a href="#" style={{ color: 'var(--fb-blue)' }}>Terms</a>, <a href="#" style={{ color: 'var(--fb-blue)' }}>Privacy Policy</a> and <a href="#" style={{ color: 'var(--fb-blue)' }}>Cookies Policy</a>.
            </p>
            <div style={{ textAlign: 'center' }}>
              <button
                type="submit"
                className="btn-green"
                disabled={loading}
                style={{ padding: '10px 60px', fontSize: '17px' }}
              >
                {loading ? 'Creating...' : 'Sign Up'}
              </button>
            </div>
            <div style={{ textAlign: 'center', marginTop: '16px' }}>
              <Link to="/login" style={{ color: 'var(--fb-blue)', fontSize: '14px', fontWeight: 600 }}>
                Already have an account?
              </Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
