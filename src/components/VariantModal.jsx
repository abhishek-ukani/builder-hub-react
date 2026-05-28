import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useCart } from '../context/CartContext';

const VariantModal = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const variants = product?.variants || [];
  const [selectedVariantIndex, setSelectedVariantIndex] = useState(0);
  const selectedVariant = variants[selectedVariantIndex] || variants[0] || {};

  const formatVariantQuantity = (variant) => {
    const amount = variant?.quantity;
    const type = variant?.quantity_type;
    if (!amount) return '';

    const unitLabels = {
      gm: 'gm',
      kg: 'kg',
      pc: 'pcs',
      ml: 'ml',
    };

    const unitLabel = type ? unitLabels[type] || type : '';
    return `${amount}${unitLabel ? ` ${unitLabel}` : ''}`;
  };

  const handleAdd = () => {
    console.log("HANDLE ADD CLICKED");

    const price = parseFloat(selectedVariant?.price || product.price || 0);
    const compare_price = parseFloat(selectedVariant?.compare_price || product.compare_price || price);
    const cartItem = {
      id: product.id,
      name: `${product.title || product.name} ${selectedVariant?.title ? `- ${selectedVariant.title}` : ''}`.trim(),
      description: product.sort_description || product.description,
      price,
      compare_price,
      image: selectedVariant?.images?.[0]?.image || product.images?.[0]?.image || product.image,
      badge: product.product_type || product.badge,
      quantity: 1,
      raw: { product, variant: selectedVariant },
    };
    console.log("CART ITEM:", cartItem);

    addToCart(cartItem);
    onClose();
  };

  return createPortal(
    <div>
      <div className="modal-overlay" onClick={onClose}></div>
      <div className="variant-modal glass-card">
        <div className="modal-header">
          <h3>{product.title || product.name}</h3>
          <button className="close" onClick={onClose}><X size={18} /></button>
        </div>
        <p className="modal-sub">Customise as per your taste</p>

        <div className="variants-list">
          <h4>Quantity</h4>
          <div className="variant-items">
            {variants.map((v, index) => (
              <label key={v.id ?? index} className={`variant-item ${selectedVariantIndex === index ? 'selected' : ''}`}>
                <input
                  type="radio"
                  name="variant"
                  checked={selectedVariantIndex === index}
                  onChange={() => setSelectedVariantIndex(index)}
                />
                <div className="variant-info">
                  <span className="variant-title">{v.title || v.name || `${v.weight || ''}`}</span>
                  {formatVariantQuantity(v) && (
                    <span className="variant-meta">{formatVariantQuantity(v)}</span>
                  )}
                </div>
                <div className="variant-price">₹{parseFloat(v.price || 0).toFixed(0)}</div>
              </label>
            ))}
          </div>

          <div className="modal-actions">
            <div className="price-summary">₹{parseFloat(selectedVariant?.price || variants[0]?.price || 0).toFixed(2)}</div>
            <button className="btn-primary add-to-cart" onClick={handleAdd}>Add Item to cart</button>
          </div>
        </div>
      </div>

      <style>{`
        .modal-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.55);
          backdrop-filter: blur(2px);
          z-index: 1200;
        }

        .variant-modal {
          position: fixed;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: min(540px, 92%);
          max-height: min(80vh, 620px);
          overflow: auto;
          z-index: 1201;
          padding: 20px;
          border-radius: 24px;
          background: rgba(15, 23, 42, 0.94);
          border: 1px solid rgba(255,255,255,0.1);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.38);
        }

        .modal-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 10px;
        }

        .close {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: rgba(255,255,255,0.08);
          color: white;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: background 0.2s ease, transform 0.2s ease;
        }

        .close:hover {
          background: rgba(255,255,255,0.14);
          transform: translateY(-1px);
        }

        .modal-sub {
          font-weight: 600;
          font-size: 14px;
          color: var(--text-secondary);
          margin: 0 0 18px 0;
          letter-spacing: 0.02em;
        }

        .variants-list h4 {
          margin: 0 0 10px 0;
          font-size: 14px;
          color: var(--text-secondary);
        }

        .variant-items {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .variant-item {
          display: flex;
          align-items: center;
          gap: 14px;
          padding: 12px 14px;
          border-radius: 16px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(255,255,255,0.08);
          cursor: pointer;
          transition: background 0.2s ease, border-color 0.2s ease;
        }

        .variant-item:hover {
          background: rgba(59,130,246,0.08);
          border-color: rgba(59,130,246,0.18);
        }

        .variant-item input {
          width: 18px;
          height: 18px;
          accent-color: var(--accent-primary);
        }

        .variant-item.selected {
          border-color: rgba(59,130,246,0.45);
          background: rgba(59,130,246,0.08);
        }

        .variant-info {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .variant-meta {
          font-size: 13px;
          color: var(--text-secondary);
          font-weight: 600;
        }

        .variant-price {
          font-weight: 700;
          color: var(--accent-primary);
        }

        .modal-actions {
          display: flex;
          align-items: center;
          justify-content: flex-end;
          gap: 14px;
          margin-top: 18px;
        }

        .price-summary {
          font-weight: 700;
          font-size: 16px;
          color: white;
        }

        .add-to-cart {
          padding: 10px 18px;
          min-width: 180px;
          border-radius: 14px;
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          color: white;
          border: none;
          cursor: pointer;
          font-size: 14px;
          font-weight: 700;
          box-shadow: 0 12px 24px rgba(99, 102, 241, 0.18);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .add-to-cart:hover {
          transform: translateY(-1px);
          box-shadow: 0 14px 26px rgba(99, 102, 241, 0.2);
        }

        @media (max-width: 640px) {
          .variant-modal { width: 96%; }
          .modal-actions { flex-direction: column; gap: 12px; }
          .add-to-cart { width: 100%; }
        }
      `}</style>
    </div>,
    document.body
  );
};

export default VariantModal;
