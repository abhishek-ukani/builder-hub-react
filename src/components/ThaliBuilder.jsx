import React, { useState } from 'react';
import { useCart } from '../context/CartContext';

const SABJI_OPTIONS = [
  { id: 's1', name: 'Paneer Butter Masala', price: 0 },
  { id: 's2', name: 'Mix Veg', price: 0 },
  { id: 's3', name: 'Bhindi Masala', price: 0 },
];

const ROTI_OPTIONS = [
  { id: 'r1', name: 'Tandoori Roti (2 pcs)', price: 0 },
  { id: 'r2', name: 'Butter Naan (1 pc)', price: 10 },
  { id: 'r3', name: 'Chapati (3 pcs)', price: 0 },
];

const SWEET_OPTIONS = [
  { id: 'sw1', name: 'Gulab Jamun (2 pcs)', price: 0 },
  { id: 'sw2', name: 'Rasgulla (2 pcs)', price: 0 },
  { id: 'sw3', name: 'Gajar Halwa', price: 20 },
];

const ThaliBuilder = () => {
  const { addToCart } = useCart();
  const [selections, setSelections] = useState({
    sabji: '',
    roti: '',
    sweet: ''
  });

  const basePrice = 250;
  
  const calculateTotal = () => {
    let total = basePrice;
    if (selections.roti) {
      total += ROTI_OPTIONS.find(r => r.id === selections.roti)?.price || 0;
    }
    if (selections.sweet) {
      total += SWEET_OPTIONS.find(s => s.id === selections.sweet)?.price || 0;
    }
    return total;
  };

  const handleAdd = () => {
    if (!selections.sabji || !selections.roti || !selections.sweet) {
      alert("Please select all options for your Thali");
      return;
    }

    const sabjiName = SABJI_OPTIONS.find(s => s.id === selections.sabji).name;
    const rotiName = ROTI_OPTIONS.find(r => r.id === selections.roti).name;
    const sweetName = SWEET_OPTIONS.find(s => s.id === selections.sweet).name;

    addToCart({
      id: 'special-thali',
      name: 'Special Custom Thali',
      isThali: true,
      price: calculateTotal(),
      description: `${sabjiName} + ${rotiName} + ${sweetName}`,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60'
    });

    // Reset after adding
    setSelections({ sabji: '', roti: '', sweet: '' });
  };

  return (
    <div className="thali-builder glass-card">
      <div className="builder-header">
        <div className="header-text">
          <h2>Build Your Special Thali</h2>
          <p>Customize your perfect meal. Base price: ₹{basePrice}</p>
        </div>
        <div className="price-tag">₹{calculateTotal()}</div>
      </div>

      <div className="options-grid">
        <div className="option-group">
          <h3>1. Choose Sabji</h3>
          <div className="radio-list">
            {SABJI_OPTIONS.map(opt => (
              <label key={opt.id} className={`radio-label ${selections.sabji === opt.id ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="sabji" 
                  value={opt.id}
                  checked={selections.sabji === opt.id}
                  onChange={(e) => setSelections({...selections, sabji: e.target.value})}
                />
                <span className="opt-name">{opt.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="option-group">
          <h3>2. Choose Roti</h3>
          <div className="radio-list">
            {ROTI_OPTIONS.map(opt => (
              <label key={opt.id} className={`radio-label ${selections.roti === opt.id ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="roti" 
                  value={opt.id}
                  checked={selections.roti === opt.id}
                  onChange={(e) => setSelections({...selections, roti: e.target.value})}
                />
                <span className="opt-name">{opt.name}</span>
                {opt.price > 0 && <span className="opt-price">+₹{opt.price}</span>}
              </label>
            ))}
          </div>
        </div>

        <div className="option-group">
          <h3>3. Choose Sweet</h3>
          <div className="radio-list">
            {SWEET_OPTIONS.map(opt => (
              <label key={opt.id} className={`radio-label ${selections.sweet === opt.id ? 'selected' : ''}`}>
                <input 
                  type="radio" 
                  name="sweet" 
                  value={opt.id}
                  checked={selections.sweet === opt.id}
                  onChange={(e) => setSelections({...selections, sweet: e.target.value})}
                />
                <span className="opt-name">{opt.name}</span>
                {opt.price > 0 && <span className="opt-price">+₹{opt.price}</span>}
              </label>
            ))}
          </div>
        </div>
        <button className="btn-primary" onClick={handleAdd}>Add Thali to Cart</button>
      </div>
      <style>{`
        .thali-builder {
          background: linear-gradient(145deg, rgba(30,30,30,0.8), rgba(15,15,15,0.9));
          border: 1px solid var(--accent-primary);
          margin-bottom: 40px;
        }

        .builder-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 30px;
          padding-bottom: 20px;
          border-bottom: 1px solid var(--border-glass);
        }

        .builder-header h2 {
          margin-bottom: 5px;
          background: linear-gradient(135deg, #fff, #a1a1aa);
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
        }

        .builder-header p {
          color: var(--text-secondary);
        }

        .price-tag {
          font-size: 28px;
          font-weight: 700;
          color: var(--accent-primary);
          background: rgba(59, 130, 246, 0.1);
          padding: 10px 20px;
          border-radius: 12px;
        }

        .options-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 30px;
          margin-bottom: 30px;
        }

        @media (max-width: 768px) {
          .options-grid {
            grid-template-columns: 1fr;
          }
        }

        .option-group h3 {
          font-size: 16px;
          color: var(--accent-secondary);
          margin-bottom: 15px;
        }

        .radio-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .radio-label {
          display: flex;
          align-items: center;
          padding: 12px 15px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid var(--border-glass);
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .radio-label:hover {
          background: rgba(255, 255, 255, 0.08);
        }

        .radio-label.selected {
          border-color: var(--accent-primary);
          background: rgba(59, 130, 246, 0.1);
        }

        .radio-label input[type="radio"] {
          display: none;
        }

        .opt-name {
          flex-grow: 1;
          font-size: 15px;
        }

        .opt-price {
          font-size: 13px;
          color: var(--accent-primary);
          font-weight: 600;
        }
      `}</style>
    </div>
  );
};

export default ThaliBuilder;
