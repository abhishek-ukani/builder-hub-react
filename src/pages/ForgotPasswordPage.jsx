import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const { forgotPassword } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus('loading');
    const result = await forgotPassword(email);
    if (result.success) {
      setStatus('success');
      setMessage('If an account exists with that email, we have sent a password reset link.');
    } else {
      setStatus('error');
      setMessage(result.message);
    }
  };

  return (
    <AuthLayout title="Reset Password" subtitle="Enter your email to receive a reset link">
      {status === 'success' ? (
        <div style={{ textAlign: 'center' }}>
          <p style={{ marginBottom: '20px' }}>{message}</p>
          <Link to="/login" className="btn-primary" style={{ display: 'block' }}>Back to Login</Link>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="label">Email Address</label>
          <input
            type="email"
            className="input-field"
            placeholder="john@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          {status === 'error' && <p className="error-message">{message}</p>}

          <button type="submit" className="btn-primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Sending...' : 'Send Reset Link'}
          </button>

          <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px' }}>
            <Link to="/login">Back to Login</Link>
          </div>
        </form>
      )}
    </AuthLayout>
  );
};

export default ForgotPasswordPage;
