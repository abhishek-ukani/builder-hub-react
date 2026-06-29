import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { X, AlertCircle, Check } from 'lucide-react';
import { useCart } from '../context/CartContext';

const ThaliModal = ({ product, onClose }) => {
  const { addToCart } = useCart();
  const thali = product?.raw || product || {};
  const componentGroups = thali.components || [];

  // selectedOptions: { [groupId]: [optionId1, optionId2, ...] }
  const [selectedOptions, setSelectedOptions] = useState({});
  const [validationErrors, setValidationErrors] = useState({});

  // Initialize selectedOptions based on is_default
  useEffect(() => {
    const initialSelections = {};
    componentGroups.forEach((group) => {
      const defaultOptionIds = group.options
        .filter((opt) => opt.is_default)
        .map((opt) => opt.id);
      
      // If a group is required and has no default options, but max_selections is 1, pre-select the first option
      if (defaultOptionIds.length === 0 && group.options.length > 0) {
        if (group.is_required || group.min_selections > 0) {
          defaultOptionIds.push(group.options[0].id);
        }
      }

      initialSelections[group.id] = defaultOptionIds;
    });
    setSelectedOptions(initialSelections);
    setValidationErrors({});
  }, [product]);

  const handleOptionToggle = (groupId, group, optionId) => {
    const currentSelected = selectedOptions[groupId] || [];
    const maxSelections = group.max_selections || 1;

    let newSelected = [];

    if (maxSelections === 1) {
      // Radio logic: replace selection
      newSelected = [optionId];
    } else {
      // Checkbox logic: toggle selection
      if (currentSelected.includes(optionId)) {
        newSelected = currentSelected.filter((id) => id !== optionId);
      } else {
        if (currentSelected.length >= maxSelections) {
          // Alert or do nothing if max reached
          alert(`You can select a maximum of ${maxSelections} options in "${group.name}".`);
          return;
        }
        newSelected = [...currentSelected, optionId];
      }
    }

    setSelectedOptions({
      ...selectedOptions,
      [groupId]: newSelected,
    });

    // Clear validation error on selection change
    if (validationErrors[groupId]) {
      setValidationErrors({
        ...validationErrors,
        [groupId]: null,
      });
    }
  };

  const calculateTotalPrice = () => {
    const basePrice = parseFloat(thali.price || 0);
    let optionsCharge = 0;

    componentGroups.forEach((group) => {
      const selectedIds = selectedOptions[group.id] || [];
      group.options.forEach((opt) => {
        if (selectedIds.includes(opt.id)) {
          optionsCharge += parseFloat(opt.extra_charge || 0);
        }
      });
    });

    return basePrice + optionsCharge;
  };

  const validateSelections = () => {
    const errors = {};
    let isValid = true;

    componentGroups.forEach((group) => {
      const selectedCount = (selectedOptions[group.id] || []).length;
      const minSelections = group.min_selections || 0;

      if (group.is_required || minSelections > 0) {
        if (selectedCount < minSelections) {
          errors[group.id] = `Please select at least ${minSelections} option(s).`;
          isValid = false;
        }
      }
    });

    setValidationErrors(errors);
    return isValid;
  };

  const handleAddThaliToCart = () => {
    if (!validateSelections()) {
      return;
    }

    const selectedOptionObjs = [];
    const optionNames = [];

    componentGroups.forEach((group) => {
      const selectedIds = selectedOptions[group.id] || [];
      group.options.forEach((opt) => {
        if (selectedIds.includes(opt.id)) {
          selectedOptionObjs.push(opt);
          const name = opt.variant?.product_name || opt.variant?.title || 'Option';
          optionNames.push(name);
        }
      });
    });

    const basePrice = parseFloat(thali.price || 0);
    const extraCharges = selectedOptionObjs.reduce(
      (sum, opt) => sum + parseFloat(opt.extra_charge || 0),
      0
    );
    const finalPrice = basePrice + extraCharges;
    const finalDescription = optionNames.join(', ');

    const cartItem = {
      id: `thali-${thali.id}`,
      name: thali.name,
      description: finalDescription,
      price: finalPrice,
      compare_price: parseFloat(thali.compare_price || finalPrice),
      image: product.image || 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60',
      badge: 'Thali',
      isThali: true,
      quantity: 1,
      thaliOptions: selectedOptionObjs.map((opt) => opt.id),
      raw: thali,
    };

    addToCart(cartItem);
    onClose();
  };

  const formatOptionQuantity = (variant) => {
    if (!variant || !variant.quantity) return '';
    const unitLabels = {
      gm: 'gm',
      kg: 'kg',
      pc: 'pcs',
      ml: 'ml',
    };
    const unit = variant.quantity_type ? unitLabels[variant.quantity_type] || variant.quantity_type : '';
    return `${variant.quantity} ${unit}`;
  };

  return createPortal(
    <div>
      <div className="thali-overlay" onClick={onClose}></div>
      <div className="thali-modal glass-card">
        <div className="modal-header">
          <div className="header-info">
            <h3>Customise {thali.name}</h3>
            <p className="modal-desc">{thali.description || 'A custom combination platter.'}</p>
          </div>
          <button className="close-btn" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          {componentGroups.map((group) => {
            const minSel = group.min_selections || 0;
            const maxSel = group.max_selections || 1;
            const isGroupError = !!validationErrors[group.id];

            return (
              <div key={group.id} className={`group-section ${isGroupError ? 'has-error' : ''}`}>
                <div className="group-header">
                  <div className="group-title-row">
                    <h4>{group.name}</h4>
                    {group.is_required && <span className="required-tag">Required</span>}
                  </div>
                  <p className="group-rules">
                    {maxSel === 1 
                      ? 'Choose exactly 1 option' 
                      : `Choose ${minSel > 0 ? `at least ${minSel} and ` : ''}up to ${maxSel} options`
                    }
                  </p>
                  {isGroupError && (
                    <div className="error-message">
                      <AlertCircle size={14} />
                      <span>{validationErrors[group.id]}</span>
                    </div>
                  )}
                </div>

                <div className="options-list">
                  {group.options.map((opt) => {
                    const isSelected = (selectedOptions[group.id] || []).includes(opt.id);
                    const optExtraCharge = parseFloat(opt.extra_charge || 0);
                    const isCheckbox = maxSel > 1;

                    return (
                      <label 
                        key={opt.id} 
                        className={`option-card ${isSelected ? 'selected' : ''}`}
                      >
                        <input
                          type={isCheckbox ? "checkbox" : "radio"}
                          name={`group-${group.id}`}
                          checked={isSelected}
                          onChange={() => handleOptionToggle(group.id, group, opt.id)}
                        />
                        <div className="option-checkbox-indicator">
                          {isSelected && <Check size={12} strokeWidth={3} />}
                        </div>
                        <div className="option-details">
                          <span className="option-name">
                            {opt.variant?.product_name || opt.variant?.title || 'Custom Option'}
                          </span>
                          {opt.variant && formatOptionQuantity(opt.variant) && (
                            <span className="option-meta">
                              {formatOptionQuantity(opt.variant)}
                            </span>
                          )}
                        </div>
                        <div className="option-pricing">
                          {optExtraCharge > 0 ? (
                            <span className="extra-charge">+₹{optExtraCharge.toFixed(0)}</span>
                          ) : (
                            <span className="free-charge">Free</span>
                          )}
                        </div>
                      </label>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        <div className="modal-footer">
          <div className="total-pricing-container">
            <span className="price-label">Total Price</span>
            <span className="price-value">₹{calculateTotalPrice().toFixed(2)}</span>
          </div>
          <button 
            type="button" 
            className="btn-primary add-to-cart-btn" 
            onClick={handleAddThaliToCart}
          >
            Add Thali to Cart
          </button>
        </div>
      </div>

      <style>{`
        .thali-overlay {
          position: fixed;
          inset: 0;
          background: rgba(0, 0, 0, 0.6);
          backdrop-filter: blur(4px);
          z-index: 1200;
        }

        .thali-modal {
          position: fixed;
          left: 50%;
          top: 50%;
          transform: translate(-50%, -50%);
          width: min(600px, 94%);
          max-height: min(85vh, 750px);
          display: flex;
          flex-direction: column;
          z-index: 1201;
          border-radius: 24px;
          background: rgba(15, 23, 42, 0.96);
          border: 1px solid rgba(255, 255, 255, 0.1);
          box-shadow: 0 24px 60px rgba(0, 0, 0, 0.45);
          overflow: hidden;
        }

        .modal-header {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          padding: 24px 28px;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }

        .header-info h3 {
          font-size: 22px;
          font-weight: 700;
          color: white;
          margin: 0 0 6px 0;
        }

        .modal-desc {
          font-size: 14px;
          color: var(--text-secondary);
          margin: 0;
          line-height: 1.5;
        }

        .close-btn {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          border: none;
          background: rgba(255, 255, 255, 0.06);
          color: var(--text-secondary);
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }

        .close-btn:hover {
          background: rgba(255, 255, 255, 0.12);
          color: white;
        }

        .modal-body {
          flex: 1;
          overflow-y: auto;
          padding: 24px 28px;
          display: flex;
          flex-direction: column;
          gap: 28px;
        }

        .group-section {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .group-section.has-error {
          border-left: 3px solid var(--error);
          padding-left: 12px;
          margin-left: -15px;
        }

        .group-header {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .group-title-row {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .group-title-row h4 {
          font-size: 16px;
          font-weight: 700;
          color: white;
          margin: 0;
        }

        .required-tag {
          font-size: 10px;
          font-weight: 700;
          text-transform: uppercase;
          background: rgba(239, 68, 68, 0.15);
          color: #f87171;
          padding: 2px 6px;
          border-radius: 4px;
          letter-spacing: 0.05em;
        }

        .group-rules {
          font-size: 12px;
          color: var(--text-secondary);
          margin: 0;
        }

        .error-message {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #f87171;
          font-size: 12px;
          font-weight: 600;
          margin-top: 4px;
        }

        .options-list {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .option-card {
          display: flex;
          align-items: center;
          padding: 12px 16px;
          border-radius: 14px;
          background: rgba(255, 255, 255, 0.03);
          border: 1px solid rgba(255, 255, 255, 0.06);
          cursor: pointer;
          transition: all 0.2s ease;
        }

        .option-card input {
          display: none;
        }

        .option-checkbox-indicator {
          width: 20px;
          height: 20px;
          border-radius: 6px;
          border: 2px solid rgba(255, 255, 255, 0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          margin-right: 14px;
          color: white;
          background: rgba(0, 0, 0, 0.2);
          transition: all 0.2s;
        }

        .option-card:has(input[type="radio"]) .option-checkbox-indicator {
          border-radius: 50%;
        }

        .option-card.selected .option-checkbox-indicator {
          background: var(--accent-primary);
          border-color: var(--accent-primary);
        }

        .option-card:hover {
          background: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.12);
        }

        .option-card.selected {
          border-color: rgba(59, 130, 246, 0.4);
          background: rgba(59, 130, 246, 0.08);
        }

        .option-details {
          flex: 1;
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .option-name {
          font-size: 14px;
          font-weight: 600;
          color: white;
        }

        .option-meta {
          font-size: 12px;
          color: var(--text-secondary);
        }

        .option-pricing {
          font-size: 13px;
          font-weight: 700;
        }

        .extra-charge {
          color: var(--accent-primary);
        }

        .free-charge {
          color: var(--text-secondary);
        }

        .modal-footer {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 20px 28px;
          border-top: 1px solid rgba(255, 255, 255, 0.08);
          background: rgba(0, 0, 0, 0.2);
        }

        .total-pricing-container {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .price-label {
          font-size: 12px;
          color: var(--text-secondary);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .price-value {
          font-size: 24px;
          font-weight: 800;
          color: var(--accent-primary);
        }

        .add-to-cart-btn {
          padding: 12px 24px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 700;
        }
      `}</style>
    </div>,
    document.body
  );
};

export default ThaliModal;
