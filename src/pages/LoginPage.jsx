import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

const LoginPage = () => {
  const [formData, setFormData] = useState({ identifier: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Backend accepts 'username' or 'email' in a field, but we'll try to match their expected structure.
    // Based on backend LoginSerializer, it takes 'username', 'email', 'password'.
    // If identifier looks like an email, we send it as email.
    const isEmail = formData.identifier.includes('@');
    const loginData = {
      [isEmail ? 'email' : 'username']: formData.identifier,
      password: formData.password
    };

    const result = await login(loginData);
    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
    setIsLoading(false);
  };

  return (
    <AuthLayout title="Welcome Back" subtitle="Login to your account">
      <form onSubmit={handleSubmit}>
        <label className="label">Email or Username</label>
        <input
          type="text"
          name="identifier"
          className="input-field"
          placeholder="Enter email or username"
          value={formData.identifier}
          onChange={handleChange}
          required
        />

        <label className="label">Password</label>
        <input
          type="password"
          name="password"
          className="input-field"
          placeholder="••••••••"
          value={formData.password}
          onChange={handleChange}
          required
        />

        {error && <p className="error-message">{error}</p>}

        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? 'Signing in...' : 'Sign In'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Don't have an account? <Link to="/register">Create one</Link>
          <br /><br />
          <Link to="/forgot-password">Forgot password?</Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default LoginPage;
