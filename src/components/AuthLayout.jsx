import React from 'react';

const AuthLayout = ({ children, title, subtitle }) => {
  return (
    <div className="auth-container">
      <div className="auth-bg">
        <div className="blob blob-1"></div>
        <div className="blob blob-2"></div>
      </div>
      
      <div className="auth-content">
        <div className="glass-card">
          <div className="auth-header">
            <h1>{title}</h1>
            {subtitle && <p className="subtitle">{subtitle}</p>}
          </div>
          {children}
        </div>
      </div>

      <style>{`
        .auth-container {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          position: relative;
          overflow: hidden;
        }

        .auth-bg {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          z-index: -1;
          background: var(--bg-deep);
        }

        .blob {
          position: absolute;
          width: 500px;
          height: 500px;
          filter: blur(80px);
          opacity: 0.15;
          border-radius: 50%;
        }

        .blob-1 {
          background: var(--accent-primary);
          top: -100px;
          left: -100px;
          animation: float 20s infinite alternate;
        }

        .blob-2 {
          background: var(--accent-secondary);
          bottom: -100px;
          right: -100px;
          animation: float 25s infinite alternate-reverse;
        }

        @keyframes float {
          0% { transform: translate(0, 0); }
          100% { transform: translate(100px, 50px); }
        }

        .auth-content {
          width: 100%;
          max-width: 450px;
          position: relative;
          z-index: 1;
        }

        .auth-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .subtitle {
          color: var(--text-secondary);
          font-size: 16px;
        }

        h1 {
          font-size: 32px;
          font-weight: 700;
          margin-bottom: 8px;
        }
      `}</style>
    </div>
  );
};

export default AuthLayout;
