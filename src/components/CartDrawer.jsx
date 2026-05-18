import React from 'react';
import { X, Minus, Plus, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNavigate } from 'react-router-dom';

const CartDrawer = () => {
  const { cartItems, isCartOpen, setIsCartOpen, updateQuantity, removeFromCart, getCartTotal } = useCart();
  const navigate = useNavigate();

  if (!isCartOpen) return null;

  const handleCheckout = () => {
    setIsCartOpen(false);
    navigate('/checkout');
  };

  return (
    <>
      <div className="cart-overlay" onClick={() => setIsCartOpen(false)}></div>
      <div className="cart-drawer glass-card">
        <div className="cart-header">
          <div className="header-title">
            <ShoppingBag size={24} />
            <h2>Your Cart</h2>
          </div>
          <button className="close-btn" onClick={() => setIsCartOpen(false)}>
            <X size={24} />
          </button>
        </div>

        <div className="cart-content">
          {cartItems.length === 0 ? (
            <div className="empty-cart">
              <ShoppingBag size={48} className="empty-icon" />
              <p>Your cart is empty</p>
              <button className="btn-primary" onClick={() => setIsCartOpen(false)}>Browse Menu</button>
            </div>
          ) : (
            <div className="cart-items">
              {cartItems.map(item => (
                <div key={item.cartId || item.id} className="cart-item">
                  <div className="item-details">
                    <h4>{item.name}</h4>
                    {item.isThali && <p className="item-desc">{item.description}</p>}
                    <span className="item-price">₹{item.price}</span>
                  </div>
                  <div className="item-actions">
                    <div className="quantity-control">
                      <button onClick={() => updateQuantity(item.cartId || item.id, item.quantity - 1)}>
                        <Minus size={16} />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateQuantity(item.cartId || item.id, item.quantity + 1)}>
                        <Plus size={16} />
                      </button>
                    </div>
                    <button className="remove-btn" onClick={() => removeFromCart(item.cartId || item.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="cart-footer">
            <div className="total-row">
              <span>Total</span>
              <span className="total-price">₹{getCartTotal()}</span>
            </div>
            <button className="btn-primary checkout-btn" onClick={handleCheckout}>
              Proceed to Checkout
            </button>
          </div>
        )}
      </div>

      <style>{`
        .cart-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 999;
        }

        .cart-drawer {
          position: fixed;
          top: 0;
          right: 0;
          bottom: 0;
          width: 100%;
          max-width: 400px;
          background: var(--bg-surface);
          z-index: 1000;
          border-radius: 20px 0 0 20px;
          display: flex;
          flex-direction: column;
          padding: 0;
          overflow: hidden;
          box-shadow: -5px 0 30px rgba(0, 0, 0, 0.5);
          animation: slideIn 0.3s forwards;
        }

        @keyframes slideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .cart-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 25px;
          border-bottom: 1px solid var(--border-glass);
        }

        .header-title {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .header-title h2 {
          margin: 0;
          font-size: 20px;
        }

        .close-btn {
          background: none;
          border: none;
          color: var(--text-secondary);
          cursor: pointer;
          transition: color 0.2s;
        }

        .close-btn:hover {
          color: white;
        }

        .cart-content {
          flex-grow: 1;
          overflow-y: auto;
          padding: 20px 25px;
        }

        .empty-cart {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-secondary);
          text-align: center;
        }

        .empty-icon {
          margin-bottom: 20px;
          opacity: 0.5;
        }

        .empty-cart p {
          margin-bottom: 25px;
          font-size: 18px;
        }

        .cart-items {
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .cart-item {
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-glass);
          padding: 15px;
          border-radius: 12px;
        }

        .item-details h4 {
          margin: 0 0 5px 0;
          font-size: 16px;
        }

        .item-desc {
          font-size: 12px;
          color: var(--text-secondary);
          margin-bottom: 8px;
        }

        .item-price {
          font-weight: 600;
          color: var(--accent-primary);
          display: block;
          margin-bottom: 15px;
        }

        .item-actions {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .quantity-control {
          display: flex;
          align-items: center;
          gap: 15px;
          background: rgba(0, 0, 0, 0.2);
          padding: 5px;
          border-radius: 8px;
        }

        .quantity-control button {
          background: none;
          border: none;
          color: white;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 5px;
        }

        .quantity-control button:hover {
          color: var(--accent-primary);
        }

        .remove-btn {
          background: none;
          border: none;
          color: var(--error);
          font-size: 13px;
          cursor: pointer;
        }

        .cart-footer {
          padding: 20px 25px;
          border-top: 1px solid var(--border-glass);
          background: rgba(0, 0, 0, 0.2);
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 18px;
          font-weight: 600;
          margin-bottom: 20px;
        }

        .total-price {
          color: var(--accent-primary);
          font-size: 24px;
        }

        .checkout-btn {
          width: 100%;
          padding: 15px;
          font-size: 16px;
        }
      `}</style>
    </>
  );
};

export default CartDrawer;
