import React, { useEffect, useState } from 'react';
import api from '../api/api';

const emptyForm = {
    full_name: '',
    phone_number: '',
    address_type: 'home',
    address_line_1: '',
    address_line_2: '',
    landmark: '',
    area: '',
    city: '',
    pincode: '',
    is_default: false,
};

const buildAddressText = (address) => {
    return [
        address.address_line_1,
        address.address_line_2,
        address.landmark,
        address.area,
        address.city,
        address.pincode,
    ]
        .filter(Boolean)
        .join(', ');
};

const AddressManager = () => {
    const [addresses, setAddresses] = useState([]);
    const [formData, setFormData] = useState(emptyForm);
    const [editingId, setEditingId] = useState(null);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const fetchAddresses = async () => {
        try {
            setLoading(true);
            const response = await api.get('/user/addresses/');
            setAddresses(response.data || []);
        } catch (err) {
            console.error(err);
            setError('Unable to load saved addresses right now.');
        } finally {
            setLoading(false);
        }
    };
    const addressesData = addresses?.results || [];


    useEffect(() => {
        fetchAddresses();
    }, []);

    const resetForm = () => {
        setFormData(emptyForm);
        setEditingId(null);
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSaving(true);
        setError('');

        try {
            if (editingId) {
                await api.put(`/user/addresses/${editingId}/`, formData);
            } else {
                await api.post('/user/addresses/', formData);
            }
            await fetchAddresses();
            resetForm();
        } catch (err) {
            const message = err.response?.data || 'Unable to save address.';
            setError(typeof message === 'string' ? message : 'Please check your input.');
        } finally {
            setSaving(false);
        }
    };

    const handleEdit = (address) => {
        setEditingId(address.id);
        setFormData({
            full_name: address.full_name || '',
            phone_number: address.phone_number || '',
            address_type: address.address_type || 'home',
            address_line_1: address.address_line_1 || '',
            address_line_2: address.address_line_2 || '',
            landmark: address.landmark || '',
            area: address.area || '',
            city: address.city || '',
            pincode: address.pincode || '',
            is_default: Boolean(address.is_default),
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const handleDelete = async (addressId) => {
        if (!window.confirm('Delete this address?')) return;

        try {
            await api.delete(`/user/addresses/${addressId}/`);
            await fetchAddresses();
            if (editingId === addressId) {
                resetForm();
            }
        } catch (err) {
            console.error(err);
            setError('Unable to delete address.');
        }
    };

    return (
        <div className="address-manager">
            <div className="address-grid">
                <div className="address-list glass-card">
                    <div className="section-heading">
                        <h3>Saved Addresses</h3>
                        <p>{addresses.length} address{addresses.length === 1 ? '' : 'es'} saved</p>
                    </div>

                    {loading ? (
                        <div className="address-empty">Loading addresses...</div>
                    ) : addresses.length === 0 ? (
                        <div className="address-empty">You have no saved addresses yet.</div>
                    ) : (
                        <div className="saved-addresses">
                            {addressesData.map((address) => (
                                <div key={address.id} className="address-card">
                                    <div className="address-card-header">
                                        <span className="address-type">{address.address_type?.toUpperCase()}</span>
                                        {address.is_default && <span className="badge">Default</span>}
                                    </div>
                                    <h4>{address.full_name}</h4>
                                    <p>{buildAddressText(address)}</p>
                                    <p>{address.phone_number}</p>
                                    <div className="address-actions">
                                        <button type="button" className="btn-link" onClick={() => handleEdit(address)}>
                                            Edit
                                        </button>
                                        <button type="button" className="btn-link danger" onClick={() => handleDelete(address.id)}>
                                            Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                <div className="address-form glass-card">
                    <div className="section-heading">
                        <h3>{editingId ? 'Update Address' : 'Add New Address'}</h3>
                        <p>{editingId ? 'Edit this address and save your changes.' : 'Add a fresh delivery address for fast checkout.'}</p>
                    </div>

                    <form onSubmit={handleSubmit}>
                        <label className="label">Full Name</label>
                        <input
                            className="input-field"
                            value={formData.full_name}
                            onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                            required
                            placeholder="Name for delivery"
                        />

                        <label className="label">Phone Number</label>
                        <input
                            className="input-field"
                            type="tel"
                            value={formData.phone_number}
                            onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                            required
                            placeholder="10-digit mobile number"
                        />

                        <label className="label">Address Type</label>
                        <select
                            className="input-field"
                            value={formData.address_type}
                            onChange={(e) => setFormData({ ...formData, address_type: e.target.value })}
                        >
                            <option value="home">Home</option>
                            <option value="work">Work</option>
                            <option value="other">Other</option>
                        </select>

                        <label className="label">Address Line 1</label>
                        <input
                            className="input-field"
                            value={formData.address_line_1}
                            onChange={(e) => setFormData({ ...formData, address_line_1: e.target.value })}
                            required
                            placeholder="House number, street, locality"
                        />

                        <label className="label">Address Line 2</label>
                        <input
                            className="input-field"
                            value={formData.address_line_2}
                            onChange={(e) => setFormData({ ...formData, address_line_2: e.target.value })}
                            placeholder="Apartment, building, landmark"
                        />

                        <label className="label">Landmark</label>
                        <input
                            className="input-field"
                            value={formData.landmark}
                            onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                            placeholder="Nearby landmark"
                        />

                        <label className="label">Area / Locality</label>
                        <input
                            className="input-field"
                            value={formData.area}
                            onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                            placeholder="Area or locality"
                        />

                        <label className="label">City</label>
                        <input
                            className="input-field"
                            value={formData.city}
                            onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                            required
                            placeholder="City"
                        />

                        <label className="label">Pincode</label>
                        <input
                            className="input-field"
                            type="text"
                            value={formData.pincode}
                            onChange={(e) => setFormData({ ...formData, pincode: e.target.value })}
                            required
                            placeholder="6-digit pincode"
                        />

                        <label className="label checkbox-label">
                            <input
                                type="checkbox"
                                checked={formData.is_default}
                                onChange={(e) => setFormData({ ...formData, is_default: e.target.checked })}
                            />
                            Set as default address
                        </label>

                        {error && <p className="error-message">{error}</p>}
                        <button type="submit" className="btn-primary" disabled={saving}>
                            {saving ? 'Saving...' : editingId ? 'Save Changes' : 'Add Address'}
                        </button>
                        {editingId && (
                            <button type="button" className="btn-secondary" onClick={resetForm}>
                                Cancel
                            </button>
                        )}
                    </form>
                </div>
            </div>

            <style>{`
        .address-manager {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 30px;
        }

        .address-header h2 {
          font-size: 32px;
          margin-bottom: 8px;
        }

        .address-header p {
          color: var(--text-secondary);
          max-width: 680px;
        }

        .address-grid {
          display: grid;
          grid-template-columns: 1.2fr 0.8fr;
          gap: 28px;
        }

        @media (max-width: 960px) {
          .address-grid {
            grid-template-columns: 1fr;
          }
        }

        .address-list,
        .address-form {
          padding: 30px;
          min-height: 320px;
        }

        .section-heading {
          margin-bottom: 24px;
        }

        .section-heading h3 {
          font-size: 22px;
          margin-bottom: 8px;
        }

        .section-heading p {
          color: var(--text-secondary);
          font-size: 14px;
        }

        .saved-addresses {
          display: grid;
          gap: 18px;
        }

        .address-card {
          background: rgba(255,255,255,0.04);
          border: 1px solid var(--border-glass);
          border-radius: 18px;
          padding: 22px;
        }

        .address-card-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 14px;
        }

        .address-type {
          font-size: 12px;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--accent-secondary);
          font-weight: 700;
        }

        .badge {
          background: rgba(59, 130, 246, 0.15);
          color: var(--accent-primary);
          padding: 5px 10px;
          border-radius: 999px;
          font-size: 12px;
          font-weight: 700;
        }

        .address-card h4 {
          margin-bottom: 8px;
        }

        .address-card p {
          color: var(--text-secondary);
          line-height: 1.6;
          margin: 6px 0;
        }

        .address-actions {
          display: flex;
          gap: 14px;
          margin-top: 18px;
        }

        .btn-link {
          background: none;
          border: none;
          color: var(--accent-primary);
          font-weight: 700;
          cursor: pointer;
          padding: 0;
        }

        .btn-link:hover {
          text-decoration: underline;
        }

        .btn-link.danger {
          color: var(--error);
        }

        .address-empty {
          color: var(--text-secondary);
          min-height: 160px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          font-size: 16px;
        }

        .checkbox-label {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          margin-top: 8px;
          color: var(--text-secondary);
          font-size: 14px;
          cursor: pointer;
        }

        .btn-secondary {
          background: transparent;
          color: var(--text-primary);
          border: 1px solid rgba(255,255,255,0.12);
          padding: 12px 24px;
          border-radius: 12px;
          cursor: pointer;
          margin-left: 16px;
          transition: background 0.2s ease;
        }

        .btn-secondary:hover {
          background: rgba(255,255,255,0.06);
        }
      `}</style>
        </div>
    );
};

export default AddressManager;
