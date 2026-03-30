import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Login = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      background: 'var(--fb-gray)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px',
      flexWrap: 'wrap',
      gap: '32px',
    }}>
      {/* Left */}
      <div style={{ maxWidth: '500px', flex: '1', minWidth: '280px' }}>
        <div style={{ color: 'var(--fb-blue)', fontSize: '60px', fontWeight: 700, marginBottom: '16px', letterSpacing: '-1px' }}>
          facebook
        </div>
        <p style={{ fontSize: '26px', lineHeight: '32px', color: '#1c1e21' }}>
          Facebook helps you connect and share with the people in your life.
        </p>
      </div>

      {/* Right - Login Form */}
      <div style={{ width: '396px' }}>
        <div className="card" style={{ padding: '20px', marginBottom: '16px' }}>
          <form onSubmit={handleSubmit}>
            {error && (
              <div style={{ background: '#ffeaea', color: '#c00', padding: '8px 12px', borderRadius: '6px', marginBottom: '12px', fontSize: '14px' }}>
                {error}
              </div>
            )}
            <input
              type="email"
              placeholder="Email address or phone number"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              style={{
                width: '100%', padding: '14px 16px', fontSize: '17px',
                border: '1px solid var(--fb-border)', borderRadius: '6px',
                marginBottom: '12px', outline: 'none',
              }}
            />
            <input
              type="password"
              placeholder="Password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              style={{
                width: '100%', padding: '14px 16px', fontSize: '17px',
                border: '1px solid var(--fb-border)', borderRadius: '6px',
                marginBottom: '12px', outline: 'none',
              }}
            />
            <button
              type="submit"
              className="btn-primary"
              disabled={loading}
              style={{ width: '100%', padding: '14px', fontSize: '20px', borderRadius: '6px', marginBottom: '16px' }}
            >
              {loading ? 'Logging in...' : 'Log in'}
            </button>
            <div style={{ textAlign: 'center', marginBottom: '16px' }}>
              <a href="#" style={{ color: 'var(--fb-blue)', fontSize: '14px' }}>Forgot password?</a>
            </div>
            <div style={{ borderTop: '1px solid var(--fb-border)', paddingTop: '16px', textAlign: 'center' }}>
              <Link to="/register">
                <button className="btn-green" style={{ padding: '14px 20px', fontSize: '17px' }}>
                  Create new account
                </button>
              </Link>
            </div>
          </form>
        </div>
        <p style={{ textAlign: 'center', fontSize: '14px' }}>
          <strong>Create a Page</strong> for a celebrity, brand or business.
        </p>
      </div>
    </div>
  );
};

export default Login;
