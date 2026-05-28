import React from 'react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const BottomCartButton = () => {
  const { cartItems, getCartTotal } = useCart();
  const navigate = useNavigate();

  if (!cartItems || cartItems.length === 0) return null;

  const totalCount = cartItems.reduce((s, i) => s + (i.quantity || 0), 0);

  return (
    <div className="bottom-cart">
      <div className="cart-summary" onClick={() => navigate('/checkout')}>
        <div className="count">{totalCount}</div>
        <div className="text">View Cart</div>
        <div className="amount">₹{getCartTotal().toFixed(2)}</div>
      </div>
      <button className="goto" onClick={() => navigate('/checkout')}>
        Checkout
      </button>

      <style>{`
        .bottom-cart {
          position: fixed;
          left: 50%;
          transform: translateX(-50%);
          bottom: 24px;
          display: flex;
          gap: 12px;
          z-index: 1100;
        }

        .cart-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          background: rgba(0,0,0,0.6);
          padding: 10px 14px;
          border-radius: 999px;
          color: white;
          cursor: pointer;
          min-width: 220px;
        }

        .count {
          background: rgba(255,255,255,0.08);
          padding: 6px 10px;
          border-radius: 999px;
          font-weight: 800;
        }

        .text { font-weight: 700; }

        .amount { margin-left: auto; font-weight: 800; }

        .goto {
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          color: white;
          border: none;
          padding: 10px 18px;
          border-radius: 999px;
          font-weight: 800;
          cursor: pointer;
        }

        @media (max-width: 640px) {
          .bottom-cart { bottom: 16px; gap: 8px; }
          .cart-summary { min-width: 160px; padding: 8px 12px; }
        }
      `}</style>
    </div>
  );
};

export default BottomCartButton;
