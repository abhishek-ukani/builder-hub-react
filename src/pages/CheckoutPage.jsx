import React, { useState, useEffect } from 'react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import { useNavigate } from 'react-router-dom';
import api from '../api/api';
import { ChevronRight } from 'lucide-react';

const CheckoutPage = () => {
  const { cartItems, getCartTotal, clearCart, updateQuantity, getDiscount } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    notes: ''
  });
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAddresses = async () => {
      try {
        const response = await api.get('/user/addresses/');

        // 1. Ensure we are working with an array. 
        // If response.data is an object with a nested list, extract it (e.g., response.data.results).
        // If it's already an array, use it. Otherwise, default to an empty array.
        const addressList = Array.isArray(response.data)
          ? response.data
          : (response.data?.results || response.data?.addresses || []);

        setAddresses(addressList);

        // 2. Use the guaranteed array for finding the default
        const defaultAddress = addressList.find((a) => a.is_default);

        if (defaultAddress) {
          setSelectedAddressId(String(defaultAddress.id));
        } else if (addressList.length > 0) {
          setSelectedAddressId(String(addressList[0].id));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAddresses();
  }, []);

  if (cartItems.length === 0 && !isSubmitting) {
    return (
      <div className="checkout-container">
        <Navbar />
        <div className="empty-state glass-card">
          <h2>Your cart is empty!</h2>
          <p>Add some items to your cart to proceed with checkout.</p>
          <button className="btn-primary" onClick={() => navigate('/')} style={{ marginTop: '20px', width: 'auto', padding: '12px 32px' }}>
            Back to Menu
          </button>
        </div>
      </div>
    );
  }

  const subtotal = getCartTotal();
  const taxAmount = parseFloat((subtotal * 0.05).toFixed(2));
  const shippingCharge = subtotal > 499 ? 0 : (subtotal > 0 ? Math.min(30, Math.max(10, Math.round(subtotal * 0.05))) : 0);
  const totalAmount = parseFloat((subtotal + taxAmount + shippingCharge).toFixed(2));
  const discountAmount = getDiscount();

  const selectedAddress = addresses.find((a) => String(a.id) === selectedAddressId);

  const normalizeAddressId = () => {
    const parsed = Number(selectedAddressId);
    return Number.isNaN(parsed) ? selectedAddressId : parsed;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!selectedAddress) {
      setError('Please add or select a delivery address.');
      return;
    }

    setIsSubmitting(true);

    try {
      // Prepare items from cart
      // Extract variant ID from cart items - can be stored in raw.variant.id or parsed from composite IDs
      const items = cartItems.map((item) => {
        if (item.isThali) {
          const thaliId = item.raw?.id || item.id.replace('thali-', '');
          return {
            thali: thaliId,
            thali_options: item.thaliOptions || [],
            quantity: item.quantity,
            unit_price: item.price,
          };
        }

        let variantId = null;

        // Try to get variant ID from raw.variant.id (for VariantModal additions)
        if (item.raw?.variant?.id) {
          variantId = item.raw.variant.id;
        }
        // For simple items without variants, use product ID as fallback
        else if (!variantId && item.raw?.product) {
          // Product with first variant
          const firstVariant = item.raw.product.variants?.[0];
          variantId = firstVariant?.id || item.raw.product.id;
        }
        // Last resort: use item id directly if it's a UUID pattern
        else {
          variantId = item.id;
        }

        return {
          variant: variantId,
          quantity: item.quantity,
          unit_price: item.price,
        };
      });

      // Prepare order payload
      const orderPayload = {
        delivery_address: normalizeAddressId(),
        special_instructions: formData.notes || '',
        tax_amount: taxAmount.toFixed(2),
        shipping_charge: shippingCharge.toFixed(2),
        discount_amount: discountAmount.toFixed(2),
        city: selectedAddress?.city || '',
        grand_total: totalAmount.toFixed(2),
        items,
      };

      // Call backend API to create order
      const response = await api.post('/order/orders/', orderPayload);

      // Order created successfully
      clearCart();
      setIsSubmitting(false);
      alert(`Order placed successfully! Your order number is ${response.data.order_number}. Your food will be delivered soon. Thank you for ordering with us!`);
      navigate('/');
    } catch (err) {
      console.error('Error placing order:', err);
      setIsSubmitting(false);
      setError(
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Failed to place order. Please try again.'
      );
    }
  };

  const buildAddressText = (addr) => {
    return [addr.address_line_1, addr.address_line_2, addr.landmark, addr.area, addr.city, addr.pincode]
      .filter(Boolean)
      .join(', ');
  };

  return (
    <div className="checkout-wrapper">
      <Navbar />

      <div className="checkout-container">
        <div className="checkout-header">
          <h1>Complete Your Order</h1>
          <p>Review your cart and delivery details before placing the order.</p>
        </div>

        <div className="checkout-grid">
          {/* Order Summary */}
          <div className="checkout-section order-summary glass-card">
            <h2>Order Summary</h2>

            <div className="summary-items">
              {cartItems.map((item) => (
                <div key={item.cartId || item.id} className="summary-item">
                  <div className="item-info">
                    <div className="qty-controls">
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.cartId || item.id, item.quantity - 1)}
                      >
                        −
                      </button>
                      <span className="qty-value">{item.quantity}</span>
                      <button
                        type="button"
                        className="qty-btn"
                        onClick={() => updateQuantity(item.cartId || item.id, item.quantity + 1)}
                      >
                        +
                      </button>
                    </div>
                    <div>
                      <p className="name">{item.name}</p>
                      {item.description && <p className="desc">{item.description}</p>}

                    </div>
                  </div>
                  <div className="price-info">
                    <span className="price">₹{(item.price * item.quantity).toFixed(2)}</span>
                    <span className="original-price">₹{(item.compare_price * item.quantity).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="price-breakdown">
              <div className="breakdown-row">
                <span>Subtotal</span>
                <span>₹{subtotal.toFixed(2)}</span>
              </div>
              <div className="breakdown-row">
                <span>Tax & GST (5%)</span>
                <span>₹{taxAmount.toFixed(2)}</span>
              </div>
              <div className="breakdown-row">
                <span>Delivery Fee</span>
                <span className={shippingCharge === 0 ? 'free' : ''}>{shippingCharge === 0 ? 'FREE' : `₹${shippingCharge.toFixed(2)}`}</span>
              </div>
              <div className="breakdown-row discount">
                <span>Discount</span>
                <span>₹{discountAmount.toFixed(2)}</span>
              </div>
              <div className="breakdown-row total">
                <span>Total Amount</span>
                <span className="total-price">₹{totalAmount.toFixed(2)}</span>
              </div>
            </div>

            <div className="payment-badge">
              <span className="badge-label">Payment Method</span>
              <span className="badge">Cash on Delivery</span>
            </div>
          </div>

          {/* Delivery Form */}
          <div className="checkout-section delivery-form glass-card">
            <h2>Delivery Address</h2>

            {loading ? (
              <div className="loading-text">Loading addresses...</div>
            ) : addresses.length === 0 ? (
              <div className="no-addresses">
                <p>No saved addresses yet.</p>
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => navigate('/addresses')}
                >
                  Add Address <ChevronRight size={16} />
                </button>
              </div>
            ) : (
              <>
                <div className="address-list">
                  {addresses.map((address) => (
                    <label key={address.id} className="address-option">
                      <input
                        type="radio"
                        name="address"
                        value={String(address.id)}
                        checked={selectedAddressId === String(address.id)}
                        onChange={(e) => setSelectedAddressId(e.target.value)}
                      />
                      <div className="address-content">
                        <div className="address-header">
                          <span className="address-type">{address.address_type?.toUpperCase()}</span>
                          {address.is_default && <span className="default-badge">Default</span>}
                        </div>
                        <p className="address-name">{address.full_name}</p>
                        <p className="address-text">{buildAddressText(address)}</p>
                        <p className="address-phone">{address.phone_number}</p>
                      </div>
                    </label>
                  ))}
                </div>

                <button
                  type="button"
                  className="btn-link add-address-btn"
                  onClick={() => navigate('/addresses')}
                >
                  Add New Address <ChevronRight size={16} />
                </button>
              </>
            )}

            <form onSubmit={handleSubmit} className="order-form">
              <label className="label">Special Instructions (Optional)</label>
              <textarea
                className="input-field"
                rows="3"
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="e.g., No onions, Extra spicy, Allergies, etc."
              />

              {error && <p className="error-message">{error}</p>}

              <button
                type="submit"
                className="btn-primary checkout-btn"
                disabled={isSubmitting || (addresses.length === 0)}
              >
                {isSubmitting ? 'Placing Order...' : 'Place Order (COD)'}
              </button>
            </form>
          </div>
        </div>
      </div>

      <style>{`
        .checkout-wrapper {
          background: var(--bg-deep);
          min-height: 100vh;
          padding-bottom: 40px;
        }

        .checkout-container {
          max-width: 1240px;
          margin: 0 auto;
          padding: 20px;
        }

        .checkout-header {
          margin-bottom: 40px;
        }

        .checkout-header h1 {
          font-size: 36px;
          margin-bottom: 8px;
          letter-spacing: -0.01em;
        }

        .checkout-header p {
          color: var(--text-secondary);
          font-size: 16px;
        }

        .checkout-grid {
          display: grid;
          grid-template-columns: 1fr 1.2fr;
          gap: 28px;
        }

        @media (max-width: 1000px) {
          .checkout-grid {
            grid-template-columns: 1fr;
          }
        }

        .checkout-section {
          padding: 32px;
          display: flex;
          flex-direction: column;
          gap: 24px;
        }

        .checkout-section h2 {
          font-size: 20px;
          margin: 0;
          padding-bottom: 16px;
          border-bottom: 1px solid rgba(255,255,255,0.08);
        }

        .empty-state {
          text-align: center;
          padding: 60px 40px;
          margin-top: 40px;
        }

        .empty-state h2 {
          margin-bottom: 12px;
        }

        .empty-state p {
          color: var(--text-secondary);
          margin-bottom: 24px;
        }

        .summary-items {
          display: flex;
          flex-direction: column;
          gap: 16px;
          max-height: 320px;
          overflow-y: auto;
          padding-right: 8px;
        }

        .price-info {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 8px;           
        }

        .summary-item {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 16px;
          border-bottom: 1px dashed rgba(255,255,255,0.08);
        }

        .item-info {
          display: flex;
          gap: 16px;
          flex-grow: 1;
          align-items: center;
        }

        .qty-controls {
          display: inline-flex;
          align-items: center;
          gap: 8px;
        }

        .qty-btn {
          width: 32px;
          height: 32px;
          border: 1px solid rgba(255,255,255,0.12);
          background: rgba(255,255,255,0.04);
          color: white;
          border-radius: 10px;
          cursor: pointer;
          font-size: 18px;
          line-height: 1;
          display: inline-flex;
          align-items: center;
          justify-content: center;
        }

        .qty-btn:hover {
          border-color: rgba(59, 130, 246, 0.4);
        }

        .original-price {
          font-size: 12px;
          color: var(--text-secondary);
          text-decoration: line-through;
        }

        .qty-value {
          min-width: 24px;
          text-align: center;
          font-weight: 700;
          color: white;
        }

        .remove-btn {
          margin-top: 8px;
          padding: 6px 12px;
          border: 1px solid rgba(248,113,113,0.3);
          background: rgba(248,113,113,0.1);
          color: #f87171;
          border-radius: 10px;
          cursor: pointer;
          font-size: 12px;
          font-weight: 700;
        }

        .remove-btn:hover {
          background: rgba(248,113,113,0.16);
        }

        .qty {
          background: rgba(59, 130, 246, 0.15);
          color: var(--accent-primary);
          font-weight: 700;
          padding: 4px 10px;
          border-radius: 8px;
          font-size: 12px;
          min-width: 32px;
          text-align: center;
          white-space: nowrap;
        }

        .name {
          font-weight: 600;
          margin: 0 0 4px 0;
          font-size: 15px;
        }

        .desc {
          font-size: 12px;
          color: var(--text-secondary);
          margin: 0;
        }

        .price {
          font-weight: 700;
          color: white;
          white-space: nowrap;
        }

        .price-breakdown {
          background: rgba(255,255,255,0.02);
          padding: 16px;
          border-radius: 14px;
          border: 1px solid rgba(255,255,255,0.06);
        }

        .breakdown-row {
          display: flex;
          justify-content: space-between;
          font-size: 14px;
          margin-bottom: 10px;
        }

        .breakdown-row.total {
          border-top: 1px solid rgba(255,255,255,0.1);
          padding-top: 10px;
          margin-top: 10px;
          font-weight: 700;
          font-size: 16px;
        }

        .breakdown-row.discount {
          border-top: 1px solid rgba(255,255,255,0.1);
          padding-top: 10px;
          margin-top: 10px;
          font-size: 14px;
          color: var(--success);
        }

        .total-price {
          color: var(--accent-primary);
          font-size: 18px;
        }

        .free {
          color: var(--success);
          font-weight: 700;
        }

        .payment-badge {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 16px;
          background: rgba(16, 185, 129, 0.08);
          border-radius: 12px;
          border: 1px solid rgba(16, 185, 129, 0.15);
        }

        .badge-label {
          color: var(--text-secondary);
          font-size: 13px;
        }

        .badge {
          background: rgba(16, 185, 129, 0.2);
          color: var(--success);
          padding: 8px 14px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
        }

        .address-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .address-option {
          display: flex;
          align-items: flex-start;
          padding: 16px;
          background: rgba(255,255,255,0.02);
          border: 2px solid rgba(255,255,255,0.06);
          border-radius: 12px;
          cursor: pointer;
          transition: all 0.25s ease;
        }

        .address-option input {
          margin-right: 14px;
          margin-top: 4px;
          cursor: pointer;
          accent-color: var(--accent-primary);
        }

        .address-option:has(input:checked) {
          border-color: var(--accent-primary);
          background: rgba(59, 130, 246, 0.08);
        }

        .address-content {
          flex-grow: 1;
        }

        .address-header {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
        }

        .address-type {
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--accent-secondary);
        }

        .default-badge {
          background: rgba(59, 130, 246, 0.2);
          color: var(--accent-primary);
          padding: 3px 8px;
          border-radius: 6px;
          font-size: 11px;
          font-weight: 700;
        }

        .address-name {
          font-weight: 700;
          margin: 0 0 4px 0;
          font-size: 14px;
        }

        .address-text {
          color: var(--text-secondary);
          font-size: 13px;
          line-height: 1.5;
          margin: 4px 0;
        }

        .address-phone {
          color: var(--text-secondary);
          font-size: 12px;
          margin: 6px 0 0 0;
        }

        .loading-text,
        .no-addresses {
          text-align: center;
          color: var(--text-secondary);
          padding: 20px;
          font-size: 14px;
        }

        .btn-link {
          background: none;
          border: none;
          color: var(--accent-primary);
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 8px;
        }

        .btn-link:hover {
          text-decoration: underline;
        }

        .add-address-btn {
          align-self: flex-start;
          margin-top: 8px;
        }

        .order-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid rgba(255,255,255,0.06);
        }

        .checkout-btn {
          padding: 16px;
          font-size: 16px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          margin-top: 8px;
        }

        .checkout-btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
};

export default CheckoutPage;
