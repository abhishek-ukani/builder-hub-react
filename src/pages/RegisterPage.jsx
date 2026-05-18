import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import AuthLayout from '../components/AuthLayout';
import { useAuth } from '../context/AuthContext';

const RegisterPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setIsLoading(true);

    const result = await register(formData);
    if (result.success) {
      alert('Registration successful! Please check your email to verify your account.');
      navigate('/login');
    } else {
      setErrors(result.message);
    }
    setIsLoading(false);
  };

  return (
    <AuthLayout title="Create Account" subtitle="Join the Builder Hub community">
      <form onSubmit={handleSubmit}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
          <div>
            <label className="label">First Name</label>
            <input
              type="text"
              name="first_name"
              className="input-field"
              placeholder="John"
              value={formData.first_name}
              onChange={handleChange}
              required
            />
          </div>
          <div>
            <label className="label">Last Name</label>
            <input
              type="text"
              name="last_name"
              className="input-field"
              placeholder="Doe"
              value={formData.last_name}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <label className="label">Username</label>
        <input
          type="text"
          name="username"
          className="input-field"
          placeholder="johndoe123"
          value={formData.username}
          onChange={handleChange}
          required
        />
        {errors.username && <p className="error-message">{errors.username[0]}</p>}

        <label className="label">Email Address</label>
        <input
          type="email"
          name="email"
          className="input-field"
          placeholder="john@example.com"
          value={formData.email}
          onChange={handleChange}
          required
        />
        {errors.email && <p className="error-message">{errors.email[0]}</p>}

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
        {errors.password && <p className="error-message">{errors.password[0]}</p>}

        <button type="submit" className="btn-primary" disabled={isLoading}>
          {isLoading ? 'Creating Account...' : 'Sign Up'}
        </button>

        <div style={{ textAlign: 'center', marginTop: '20px', fontSize: '14px', color: 'var(--text-secondary)' }}>
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </form>
    </AuthLayout>
  );
};

export default RegisterPage;
