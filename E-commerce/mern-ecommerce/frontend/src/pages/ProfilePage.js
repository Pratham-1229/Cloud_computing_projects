import React, { useEffect, useState } from 'react';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';
import ProductGrid from '../components/ProductGrid';
import { useCart } from '../context/CartContext';

const tabs = ['My Info', 'Addresses', 'Wishlist', 'Security'];

function ProfilePage() {
  const { user, token, updateProfile } = useAuth();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState('My Info');
  const [info, setInfo] = useState({ name: '', email: '', phone: '', avatar: '' });
  const [addresses, setAddresses] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '' });

  useEffect(() => {
    if (user) {
      setInfo({ name: user.name || '', email: user.email || '', phone: user.phone || '', avatar: user.avatar || '' });
      setAddresses(user.addresses || []);
    }
  }, [user]);

  const loadWishlist = async () => {
    const res = await apiRequest('/users/wishlist', { token });
    setWishlist(res.data.wishlist || []);
  };

  useEffect(() => {
    if (activeTab === 'Wishlist') loadWishlist();
  }, [activeTab]);

  const saveInfo = async (e) => {
    e.preventDefault();
    await updateProfile(info);
  };

  const addAddress = async () => {
    const res = await apiRequest('/users/address', {
      method: 'POST',
      token,
      body: { label: 'Home', street: 'Street', city: 'City', state: 'State', zipCode: '00000', country: 'Country' },
    });
    setAddresses(res.data.addresses || []);
  };

  const removeAddress = async (id) => {
    const res = await apiRequest(`/users/address/${id}`, { method: 'DELETE', token });
    setAddresses(res.data.addresses || []);
  };

  const removeWishlist = async (id) => {
    await apiRequest(`/users/wishlist/${id}`, { method: 'DELETE', token });
    loadWishlist();
  };

  const changePassword = async (e) => {
    e.preventDefault();
    await apiRequest('/auth/password', { method: 'PUT', token, body: passwordData });
    setPasswordData({ currentPassword: '', newPassword: '' });
  };

  return (
    <div>
      <h2>My Profile</h2>
      <div className="tabs">
        {tabs.map((tab) => (
          <button key={tab} className={activeTab === tab ? 'active' : ''} onClick={() => setActiveTab(tab)}>
            {tab}
          </button>
        ))}
      </div>

      {activeTab === 'My Info' && (
        <form className="form-grid" onSubmit={saveInfo}>
          <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} placeholder="Name" />
          <input value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} placeholder="Email" />
          <input value={info.phone} onChange={(e) => setInfo({ ...info, phone: e.target.value })} placeholder="Phone" />
          <input value={info.avatar} onChange={(e) => setInfo({ ...info, avatar: e.target.value })} placeholder="Avatar URL" />
          <button className="btn">Save</button>
        </form>
      )}

      {activeTab === 'Addresses' && (
        <div>
          <button className="btn" onClick={addAddress}>
            Add Address
          </button>
          {addresses.map((a) => (
            <div key={a._id} className="address-card">
              <p>{a.label}: {a.street}, {a.city}, {a.state}</p>
              <button className="btn danger" onClick={() => removeAddress(a._id)}>
                Delete
              </button>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'Wishlist' && (
        <div>
          <ProductGrid products={wishlist} onAddToCart={addToCart} />
          <div className="wishlist-remove-list">
            {wishlist.map((p) => (
              <button key={p._id} className="btn danger" onClick={() => removeWishlist(p._id)}>
                Remove {p.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'Security' && (
        <form className="form-grid" onSubmit={changePassword}>
          <input
            type="password"
            placeholder="Current password"
            value={passwordData.currentPassword}
            onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
          />
          <input
            type="password"
            placeholder="New password"
            value={passwordData.newPassword}
            onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
          />
          <button className="btn">Change Password</button>
        </form>
      )}
    </div>
  );
}

export default ProfilePage;
