import React from 'react';
import { useCart } from '../context/CartContext';

const ProductCard = ({ product }) => {
  const { addToCart } = useCart();

  const handleAdd = () => {
    addToCart(product);
  };

  return (
    <div className="product-card glass-card">
      <div className="image-container">
        <img src={product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'} alt={product.name} />
      </div>
      <div className="product-info">
        <h3>{product.name}</h3>
        <p className="description">{product.description}</p>
        <div className="product-footer">
          <span className="price">₹{product.price}</span>
          <button onClick={handleAdd} className="btn-add">Add</button>
        </div>
      </div>

      <style>{`
        .product-card {
          padding: 0;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: transform 0.3s ease;
        }

        .product-card:hover {
          transform: translateY(-5px);
        }

        .image-container {
          height: 180px;
          width: 100%;
          overflow: hidden;
        }

        .image-container img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform 0.5s ease;
        }

        .product-card:hover .image-container img {
          transform: scale(1.05);
        }

        .product-info {
          padding: 20px;
          display: flex;
          flex-direction: column;
          flex-grow: 1;
        }

        h3 {
          font-size: 18px;
          margin-bottom: 8px;
        }

        .description {
          color: var(--text-secondary);
          font-size: 14px;
          margin-bottom: 20px;
          line-height: 1.4;
          flex-grow: 1;
        }

        .product-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .price {
          font-size: 20px;
          font-weight: 700;
          color: var(--accent-primary);
        }

        .btn-add {
          background: rgba(255, 255, 255, 0.1);
          border: 1px solid var(--accent-primary);
          color: white;
          padding: 8px 20px;
          border-radius: 20px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
        }

        .btn-add:hover {
          background: var(--accent-primary);
          box-shadow: 0 4px 15px rgba(59, 130, 246, 0.4);
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
