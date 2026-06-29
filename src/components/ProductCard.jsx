import React, { useState } from 'react';
import { useCart } from '../context/CartContext';
import VariantModal from './VariantModal';
import ThaliModal from './ThaliModal';

const ProductCard = ({ product }) => {
  const { cartItems, addToCart, updateQuantity } = useCart();
  const [showModal, setShowModal] = useState(false);
  const [showThaliModal, setShowThaliModal] = useState(false);

  const matchingCartItem = cartItems.find((item) => {
    const itemProdId = item.raw?.product?.id || item.raw?.id || item.id?.toString().split('-')[0];
    const productId = product.raw?.product?.id || product.id;
    return itemProdId === productId;
  });

  const quantity = matchingCartItem?.quantity || 0;

  const isThali = product.badge === 'Thali' || product.raw?.product_type === 'thali';

  const handleAdd = () => {
    if (isThali) {
      setShowThaliModal(true);
      return;
    }
    const variants = product.raw?.variants || product.variants;
    if (variants && variants.length > 1) {
      setShowModal(true);
      return;
    }

    const price = Number.isFinite(Number(product.price)) ? parseFloat(product.price) : parseFloat(variants?.[0]?.price) || 0;
    const compare_price = Number.isFinite(Number(product.compare_price)) ? parseFloat(product.compare_price) : parseFloat(variants?.[0]?.compare_price) || price;
    const cartItem = {
      id: product.id,
      name: product.name || product.title,
      description: product.description || product.sort_description,
      price,
      compare_price,
      image: product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
      badge: product.badge,
      quantity: 1,
      raw: product.raw || product,
    };
    console.log("CART ITEM:", cartItem);
    addToCart(cartItem);
  };

  const handleIncrement = () => {
    if (!matchingCartItem) {
      handleAdd();
      return;
    }
    updateQuantity(matchingCartItem.cartId || matchingCartItem.id, matchingCartItem.quantity + 1);
  };

  const handleDecrement = () => {
    if (!matchingCartItem) return;
    updateQuantity(matchingCartItem.cartId || matchingCartItem.id, matchingCartItem.quantity - 1);
  };

  const displayPrice = product.price ? parseFloat(product.price).toFixed(2) : '0.00';
  const displayComparePrice = product.compare_price ? parseFloat(product.compare_price).toFixed(2) : null;
  const showDiscount = displayComparePrice && parseFloat(displayComparePrice) > parseFloat(displayPrice);
  const isCustomisable = (product.raw?.variants || product.variants || []).length > 1;

  return (
    <div className="product-card glass-card">
      <div className="product-row">
        <div className="product-details">
          <div className="product-title-row">
            <h3>{product.name || product.title}</h3>
            {product.rating && (
              <span className="rating-pill">⭐ {product.rating.toFixed(1)} {product.rating_count && `(${product.rating_count})`}</span>
            )}
          </div>

          <div className="meta-row">
            {showDiscount && <span className="original-price">₹{displayComparePrice}</span>}
            <span className="price">₹{displayPrice}</span>
          </div>

          <p className="description">{product.description || product.sort_description}</p>

        </div>

        <div className="product-media">
          <img
            src={product.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'}
            alt={product.name || product.title}
            crossOrigin="anonymous"
          />
          <div className="image-footer">
            {quantity > 0 ? (
              <div className="quantity-control-small">
                <button onClick={handleDecrement}>-</button>
                <span>{quantity}</span>
                <button onClick={handleIncrement}>+</button>
              </div>
            ) : (
              <button onClick={handleAdd} className="btn-add image-add">Add</button>
            )}
          </div>
        </div>
      </div>

      {showModal && (
        <VariantModal
          product={product.raw || product}
          onClose={() => setShowModal(false)}
        />
      )}

      {showThaliModal && (
        <ThaliModal
          product={product}
          onClose={() => setShowThaliModal(false)}
        />
      )}

      <style>{`
        .product-card {
          padding: 20px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          transition: all 0.3s ease;
          border-radius: 20px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.04);
        }

        .product-card:hover {
          transform: translateY(-2px);
          border-color: rgba(59, 130, 246, 0.3);
        }

        .product-row {
          display: flex;
          gap: 20px;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
        }

        .product-details {
          flex: 1;
          min-width: 240px;
        }

        .product-title-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          margin-bottom: 6px;
        }

        .product-title-row h3 {
          font-size: 18px;
          margin: 0;
        }

        .rating-pill {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: rgba(34,197,94,0.14);
          color: #d1fae5;
          padding: 4px 10px;
          border-radius: 999px;
          font-size: 13px;
          font-weight: 700;
        }

        .meta-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: 12px;
        }

        .price {
          font-size: 20px;
          font-weight: 800;
          color: var(--accent-primary);
        }

        .original-price {
          font-size: 14px;
          color: var(--text-secondary);
          text-decoration: line-through;
        }

        .description {
          color: var(--text-secondary);
          font-size: 14px;
          margin-bottom: 16px;
          line-height: 1.6;
        }

        .product-actions-row {
          display: flex;
          align-items: center;
          gap: 14px;
          flex-wrap: wrap;
        }

        .customisable-tag {
          color: var(--text-secondary);
          font-size: 13px;
          font-weight: 700;
          text-transform: uppercase;
          padding: 6px 10px;
          border-radius: 999px;
          background: rgba(255,255,255,0.06);
        }

        .btn-add.inline,
        .btn-add.image-add {
          background: linear-gradient(135deg, var(--accent-primary), var(--accent-secondary));
          border: none;
          color: white;
          padding: 10px 18px;
          border-radius: 12px;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.2s ease;
          box-shadow: 0 8px 24px rgba(59, 130, 246, 0.16);
        }

        .btn-add.inline:hover,
        .btn-add.image-add:hover {
          transform: translateY(-1px);
        }

        .product-media {
          width: 180px;
          min-width: 180px;
          position: relative;
          border-radius: 18px;
          overflow: hidden;
          background: rgba(255,255,255,0.05);
          box-shadow: inset 0 0 0 1px rgba(255,255,255,0.06);
        }

        .product-media img {
          width: 100%;
          height: 180px;
          object-fit: cover;
        }

        .image-footer {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 12px;
          background: rgba(0,0,0,0.12);
        }

        .quantity-control-small {
          display: inline-flex;
          align-items: center;
          gap: 12px;
          background: rgba(0,0,0,0.3);
          border-radius: 999px;
          padding: 8px 10px;
          color: white;
          font-weight: 700;
        }

        .quantity-control-small button {
          width: 28px;
          height: 28px;
          border-radius: 8px;
          border: none;
          background: rgba(255,255,255,0.1);
          color: white;
          cursor: pointer;
          font-size: 18px;
          line-height: 1;
        }

        .quantity-control-small span {
          min-width: 18px;
          text-align: center;
          display: inline-block;
        }

        @media (max-width: 840px) {
          .product-row {
            flex-direction: column;
          }

          .product-media {
            width: 100%;
            min-width: auto;
          }

          .product-media img {
            height: 240px;
          }
        }
      `}</style>
    </div>
  );
};

export default ProductCard;
