import React from 'react';
import { ShoppingBag, LogOut, User, Home, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { Link, useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cartItems, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const cartItemCount = cartItems.reduce((total, item) => total + item.quantity, 0);

  return (
    <nav className="navbar glass-card">
      <Link to="/" className="nav-brand">Foodies Hub</Link>
      <div className="nav-links">
        <Link to="/" className="nav-link">
          <Home size={16} /> Home
        </Link>
        <Link to="/addresses" className="nav-link">
          <MapPin size={16} /> Addresses
        </Link>
      </div>

      <div className="nav-actions">
        {user ? (
          <>
            <div className="user-info">
              <User size={18} />
              <span>{user.first_name || user.username}</span>
            </div>
            <button className="cart-btn" onClick={() => setIsCartOpen(true)}>
              <ShoppingBag size={20} />
              {cartItemCount > 0 && <span className="cart-badge">{cartItemCount}</span>}
            </button>
            <button onClick={handleLogout} className="logout-btn" title="Logout">
              <LogOut size={18} />
            </button>
          </>
        ) : (
          <Link to="/login" className="btn-primary" style={{ width: 'auto', padding: '8px 16px' }}>Login</Link>
        )}
      </div>

      <style>{`
        .navbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px 28px;
          margin-bottom: 36px;
          border-radius: 18px;
          position: sticky;
          top: 16px;
          z-index: 100;
          backdrop-filter: blur(24px);
          background: rgba(5, 10, 25, 0.80);
          border: 1px solid rgba(255, 255, 255, 0.08);
        }

        .nav-brand {
          font-size: 22px;
          font-weight: 800;
          letter-spacing: -0.04em;
          color: white;
          text-decoration: none;
        }

        .nav-links {
          display: flex;
          align-items: center;
          gap: 16px;
        }

        .nav-link {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          color: var(--text-secondary);
          font-weight: 600;
          text-decoration: none;
          transition: color 0.25s ease;
        }

        .nav-link:hover {
          color: white;
        }

        .nav-actions {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .user-info {
          display: flex;
          align-items: center;
          gap: 8px;
          font-weight: 600;
          font-size: 13px;
          padding-right: 14px;
          border-right: 1px solid rgba(255, 255, 255, 0.08);
        }

        .cart-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-glass);
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          position: relative;
          transition: all 0.3s ease;
        }

        .cart-btn:hover {
          background: rgba(255, 255, 255, 0.1);
          border-color: var(--accent-primary);
        }

        .cart-badge {
          position: absolute;
          top: -5px;
          right: -5px;
          background: var(--error);
          color: white;
          font-size: 12px;
          font-weight: 600;
          height: 20px;
          min-width: 20px;
          border-radius: 10px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0 5px;
        }

        .logout-btn {
          background: rgba(255, 255, 255, 0.05);
          border: 1px solid var(--border-glass);
          color: white;
          width: 40px;
          height: 40px;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .logout-btn:hover {
          background: rgba(239, 68, 68, 0.2);
          border-color: var(--error);
          color: var(--error);
        }
      `}</style>
    </nav>
  );
};

export default Navbar;
