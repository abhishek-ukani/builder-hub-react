import React from 'react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAdd = () => {
    // Use data from backend structure if available, otherwise use product directly
    const cartItem = {
      id: product.id,
      name: product.name || product.title,
      description: product.description || product.sort_description,
      price: Number.isFinite(Number(product.price)) ? parseFloat(product.price) : parseFloat(product.raw?.variants?.[0]?.price) || 0,
      image: product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
      badge: product.badge,
      quantity: 1,
    };
    addToCart(cartItem);
  };

  const displayPrice = product.price ? parseFloat(product.price).toFixed(2) : '0.00';
  const displayComparePrice = product.compare_price ? parseFloat(product.compare_price).toFixed(2) : null;
  const showDiscount = displayComparePrice && parseFloat(displayComparePrice) > parseFloat(displayPrice);

  return (
    <div className="product-card glass-card">
      <div className="image-container">
        {product.badge && <span className="badge">{product.badge}</span>}
        <img
          src={product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'}
          alt={product.name || product.title}
          crossOrigin="anonymous"
        />
        {showDiscount && (
          <span className="discount-badge">
            {Math.round(((displayComparePrice - displayPrice) / displayComparePrice) * 100)}% OFF
          </span>
        )}
      </div>
      <div className="product-info">
        <h3>{product.name || product.title}</h3>
        <p className="description">{product.description || product.sort_description}</p>
        <div className="product-footer">
          <div className="price-section">
            <span className="price">₹{displayPrice}</span>
            {showDiscount && <span className="original-price">₹{displayComparePrice}</span>}
          </div>
          <button onClick={handleAdd} className="btn-add">Add</button>
        </div>
      </div>

      <style>{`
        .product-card {
          padding: 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
          border-radius: 20px;
        }

        .product-card:hover {
          transform: translateY(-8px);
          border-color: rgba(59, 130, 246, 0.4);
        }

        .image-container {
          height: 220px;
          width: 100%;
          overflow: hidden;
          position: relative;
          background: rgba(0,0,0,0.2);
        }

        .image-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s cubic-bezier(0.34, 1.56, 0.64, 1);
        }

        .product-card:hover .image-container img {
          transform: scale(1.08);
        }

        .badge,
        .discount-badge {
          position: absolute;
          top: 12px;
          z-index: 10;
          font-size: 11px;
          font-weight: 700;
          padding: 6px 12px;
          border-radius: 8px;
          letter-spacing: 0.05em;
        }

        .badge {
          left: 12px;
          background: rgba(59, 130, 246, 0.9);
          color: white;
        }

        .discount-badge {
          right: 12px;
          background: rgba(239, 68, 68, 0.9);
          color: white;
        }

        .product-info {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
          background: linear-gradient(to bottom, rgba(255,255,255,0.02), rgba(255,255,255,0.01));
        }

        h3 {
          font-size: 16px;
          font-weight: 700;
          margin-bottom: 8px;
          line-height: 1.3;
        }

        .description {
          color: var(--text-secondary);
          font-size: 13px;
          margin-bottom: 16px;
          line-height: 1.5;
          flex-grow: 1;
          min-height: 26px;
        }

        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .price-section {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .price {
          font-size: 18px;
          font-weight: 800;
          color: var(--accent-primary);
        }

        .original-price {
          font-size: 13px;
          color: var(--text-secondary);
          text-decoration: line-through;
        }

        .btn-add {
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          border: none;
          color: white;
          padding: 10px 18px;
          border-radius: 10px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 4px 12px rgba(59, 130, 246, 0.25);
        }

        .btn-add:hover {
          transform: translateY(-2px);
          box-shadow: 0 6px 16px rgba(59, 130, 246, 0.4);
        }

        .btn-add:active {
          transform: translateY(0);
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
