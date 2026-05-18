import React, { useState } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [status, setStatus] = useState('idle');
  const [message, setMessage] = useState('');
  const { resetPassword } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) {
      setStatus('error');
      setMessage('Passwords do not match.');
      return;
    }

    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Invalid or missing token.');
      return;
    }

    setStatus('loading');
    const result = await resetPassword(token, password);
    if (result.success) {
      setStatus('success');
      setMessage('Your password has been reset successfully!');
      setTimeout(() => navigate('/login'), 2000);
    } else {
      setStatus('error');
      setMessage(result.message);
    }
  };

  return (
    <AuthLayout title="New Password" subtitle="Create a strong password for your account">
      {status === 'success' ? (
        <div style={{ textAlign: 'center' }}>
          <p>{message}</p>
          <p style={{ color: 'var(--text-secondary)', marginTop: '10px' }}>Redirecting to login...</p>
        </div>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="label">New Password</label>
          <input
            type="password"
            className="input-field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />

          <label className="label">Confirm New Password</label>
          <input
            type="password"
            className="input-field"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            required
          />

          {status === 'error' && <p className="error-message">{message}</p>}

          <button type="submit" className="btn-primary" disabled={status === 'loading'}>
            {status === 'loading' ? 'Resetting...' : 'Reset Password'}
          </button>
        </form>
      )}
    </AuthLayout>
  );
};

export default ResetPasswordPage;
