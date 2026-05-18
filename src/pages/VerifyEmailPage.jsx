import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

const VerifyEmailPage = () => {
  const [searchParams] = useSearchParams();
  const [status, setStatus] = useState('verifying');
  const [message, setMessage] = useState('Verifying your email...');
  const { verifyEmail } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const token = searchParams.get('token');
    if (!token) {
      setStatus('error');
      setMessage('Invalid verification link.');
      return;
    }

    const verify = async () => {
      const result = await verifyEmail(token);
      if (result.success) {
        setStatus('success');
        setMessage('Your email has been verified successfully!');
        setTimeout(() => navigate('/login'), 3000);
      } else {
        setStatus('error');
        setMessage(result.message || 'Verification failed. The link may have expired.');
      }
    };

    verify();
  }, [searchParams, verifyEmail, navigate]);

  return (
    <AuthLayout title="Email Verification">
      <div style={{ textAlign: 'center' }}>
        <p style={{ fontSize: '18px', marginBottom: '20px' }}>{message}</p>
        
        {status === 'success' && (
          <p style={{ color: 'var(--text-secondary)' }}>Redirecting to login in 3 seconds...</p>
        )}
        
        {status === 'error' && (
          <button className="btn-primary" onClick={() => navigate('/login')}>
            Go to Login
          </button>
        )}
      </div>
    </AuthLayout>
  );
};

export default VerifyEmailPage;
