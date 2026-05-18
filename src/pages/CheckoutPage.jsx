import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';

const CheckoutPage = () => {
  const { cartItems, getCartTotal, clearCart } = useCart();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    address: '',
    phone: '',
    notes: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (cartItems.length === 0) {
    return (
      <div className="checkout-container">
        <Navbar />
        <div className="empty-state glass-card">
          <h2>Your cart is empty!</h2>
          <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '20px', width: 'auto' }}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const handleSubmit = (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    // Simulate API call for placing order
    setTimeout(() => {
      clearCart();
      setIsSubmitting(false);
      alert('Order placed successfully! Please pay on delivery.');
      navigate('/');
    }, 1500);
  };

  return (
    <div className="checkout-container">
      <Navbar />
      
      <div className="checkout-content">
        <div className="order-summary glass-card">
          <h2>Order Summary</h2>
          <div className="summary-items">
            {cartItems.map((item) => (
              <div key={item.cartId || item.id} className="summary-item">
                <div className="item-info">
                  <span className="qty">{item.quantity}x</span>
                  <div>
                    <p className="name">{item.name}</p>
                    {item.isThali && <p className="desc">{item.description}</p>}
                  </div>
                </div>
                <span className="price">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="total-row">
            <span>Total Amount</span>
            <span className="total-price">₹{getCartTotal()}</span>
          </div>
          <div className="payment-method">
            <span className="badge">Cash on Delivery</span>
          </div>
        </div>

        <div className="delivery-form glass-card">
          <h2>Delivery Details</h2>
          <form onSubmit={handleSubmit}>
            <label className="label">Delivery Address</label>
            <textarea
              className="input-field"
              rows="3"
              value={formData.address}
              onChange={(e) => setFormData({...formData, address: e.target.value})}
              required
              placeholder="Enter your full address"
            ></textarea>

            <label className="label">Phone Number</label>
            <input
              type="tel"
              className="input-field"
              value={formData.phone}
              onChange={(e) => setFormData({...formData, phone: e.target.value})}
              required
              pattern="[0-9]{10}"
              placeholder="10-digit mobile number"
            />

            <label className="label">Special Instructions (Optional)</label>
            <input
              type="text"
              className="input-field"
              value={formData.notes}
              onChange={(e) => setFormData({...formData, notes: e.target.value})}
              placeholder="e.g., Less spicy"
            />

            <button type="submit" className="btn-primary place-order-btn" disabled={isSubmitting}>
              {isSubmitting ? 'Placing Order...' : 'Place Order (COD)'}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .checkout-container {
          max-width: 1200px;
          margin: 0 auto;
          padding: 40px 20px;
        }

        .checkout-content {
          display: grid;
          grid-template-columns: 1fr 1.5fr;
          gap: 30px;
          margin-top: 20px;
        }

        @media (max-width: 768px) {
          .checkout-content {
            grid-template-columns: 1fr;
            flex-direction: column-reverse;
            display: flex;
          }
        }

        .empty-state {
          text-align: center;
          padding: 60px 20px;
          margin-top: 40px;
        }

        .order-summary h2, .delivery-form h2 {
          margin-bottom: 25px;
          font-size: 22px;
          border-bottom: 1px solid var(--border-glass);
          padding-bottom: 15px;
        }

        .summary-items {
          display: flex;
          flex-direction: column;
          gap: 15px;
          margin-bottom: 20px;
          max-height: 300px;
          overflow-y: auto;
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding-bottom: 15px;
          border-bottom: 1px dashed rgba(255, 255, 255, 0.1);
        }

        .item-info {
          display: flex;
          gap: 12px;
          align-items: flex-start;
        }

        .qty {
          color: var(--accent-primary);
          font-weight: 600;
          font-size: 14px;
          background: rgba(59, 130, 246, 0.1);
          padding: 4px 8px;
          border-radius: 6px;
        }

        .name {
          font-weight: 500;
          margin: 0 0 4px 0;
        }

        .desc {
          font-size: 12px;
          color: var(--text-secondary);
          margin: 0;
        }

        .price {
          font-weight: 600;
        }

        .total-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 18px;
          font-weight: 600;
          padding-top: 15px;
          border-top: 2px solid var(--border-glass);
        }

        .total-price {
          color: var(--accent-primary);
          font-size: 24px;
        }

        .payment-method {
          margin-top: 20px;
          text-align: right;
        }

        .badge {
          background: rgba(16, 185, 129, 0.1);
          color: var(--success);
          padding: 6px 12px;
          border-radius: 20px;
          font-size: 14px;
          font-weight: 600;
          border: 1px solid rgba(16, 185, 129, 0.3);
        }

        .place-order-btn {
          margin-top: 20px;
          padding: 16px;
          font-size: 18px;
          text-transform: uppercase;
          letter-spacing: 1px;
        }
      `}</style>
    </div>
  );
};

export default CheckoutPage;
