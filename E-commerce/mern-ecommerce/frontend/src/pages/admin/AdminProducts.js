import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api';
import { useAuth } from '../../context/AuthContext';

function AdminProducts() {
  const { token } = useAuth();
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');

  const load = async () => {
    const res = await apiRequest('/products?limit=200');
    setProducts(res.data.products || []);
  };

  useEffect(() => {
    load();
  }, []);

  const remove = async (id) => {
    if (!window.confirm('Delete product?')) return;
    await apiRequest(`/admin/products/${id}`, { method: 'DELETE', token });
    load();
  };

  const toggle = async (id) => {
    await apiRequest(`/admin/products/${id}/toggle`, { method: 'PUT', token });
    load();
  };

  const filtered = products.filter((p) => {
    const bySearch = p.name.toLowerCase().includes(search.toLowerCase());
    const byCategory = category === 'all' || p.category === category;
    return bySearch && byCategory;
  });

  const categories = [...new Set(products.map((p) => p.category))];

  return (
    <div>
      <div className="admin-head">
        <h2>Manage Products</h2>
        <Link className="btn" to="/admin/products/add">Add Product</Link>
      </div>
      <div className="shop-toolbar">
        <input placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="all">All categories</option>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div>
      <table className="table">
        <thead>
          <tr><th>Image</th><th>Name</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
        </thead>
        <tbody>
          {filtered.map((p) => (
            <tr key={p._id}>
              <td><img className="table-thumb" src={p.thumbnail} alt={p.name} /></td>
              <td>{p.name}</td>
              <td>{p.category}</td>
              <td>${p.price.toFixed(2)}</td>
              <td>{p.stock}</td>
              <td>{p.isActive ? 'Active' : 'Inactive'}</td>
              <td>
                <Link className="btn secondary" to={`/admin/products/edit/${p._id}`}>Edit</Link>
                <button className="btn warning" onClick={() => toggle(p._id)}>Toggle</button>
                <button className="btn danger" onClick={() => remove(p._id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminProducts;
