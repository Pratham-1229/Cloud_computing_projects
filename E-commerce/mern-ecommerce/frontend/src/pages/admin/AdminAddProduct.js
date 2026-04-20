import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { apiRequest } from '../../api';
import { useAuth } from '../../context/AuthContext';

function slugify(value) {
  return value.toLowerCase().trim().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-').replace(/-+/g, '-');
}

const categories = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Kitchen',
  'Sports',
  'Beauty',
  'Toys',
  'Automotive',
  'Other',
];

function AdminAddProduct() {
  const { id } = useParams();
  const editMode = Boolean(id);
  const { token } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    slug: '',
    description: '',
    shortDesc: '',
    price: 0,
    originalPrice: 0,
    discount: 0,
    category: 'Electronics',
    subcategory: '',
    brand: '',
    stock: 0,
    sku: '',
    imagesText: '',
    isFeatured: false,
    specs: [{ key: '', value: '' }],
  });

  useEffect(() => {
    const load = async () => {
      if (!editMode) return;
      const res = await apiRequest(`/products/${id}`);
      const p = res.data.product;
      setForm({
        ...p,
        imagesText: (p.images || []).join('\n'),
        specs: p.specs?.length ? p.specs : [{ key: '', value: '' }],
      });
    };
    load();
  }, [id, editMode]);

  const setName = (name) => setForm({ ...form, name, slug: slugify(name) });

  const submit = async (e) => {
    e.preventDefault();
    const payload = {
      ...form,
      images: form.imagesText.split('\n').map((i) => i.trim()).filter(Boolean),
      specs: form.specs.filter((s) => s.key && s.value),
    };

    if (editMode) {
      await apiRequest(`/admin/products/${id}`, { method: 'PUT', token, body: payload });
    } else {
      await apiRequest('/admin/products', { method: 'POST', token, body: payload });
    }

    navigate('/admin/products');
  };

  return (
    <div>
      <h2>{editMode ? 'Edit Product' : 'Add Product'}</h2>
      <form className="form-grid" onSubmit={submit}>
        <input placeholder="Name" value={form.name} onChange={(e) => setName(e.target.value)} required />
        <input placeholder="Slug" value={form.slug} onChange={(e) => setForm({ ...form, slug: e.target.value })} />
        <textarea placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
        <textarea placeholder="Short Description" value={form.shortDesc} onChange={(e) => setForm({ ...form, shortDesc: e.target.value })} />
        <input type="number" placeholder="Price" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required />
        <input type="number" placeholder="Original Price" value={form.originalPrice} onChange={(e) => setForm({ ...form, originalPrice: Number(e.target.value) })} />
        <input type="number" placeholder="Discount" value={form.discount} onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })} />
        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
          {categories.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input placeholder="Subcategory" value={form.subcategory} onChange={(e) => setForm({ ...form, subcategory: e.target.value })} />
        <input placeholder="Brand" value={form.brand} onChange={(e) => setForm({ ...form, brand: e.target.value })} />
        <input type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required />
        <input placeholder="SKU" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
        <textarea
          placeholder="Image URLs (one per line)"
          value={form.imagesText}
          onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
        />
        <label>
          <input
            type="checkbox"
            checked={form.isFeatured}
            onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })}
          />
          Featured
        </label>

        <h4>Product Specs</h4>
        {form.specs.map((s, idx) => (
          <div key={idx} className="spec-row">
            <input
              placeholder="Key"
              value={s.key}
              onChange={(e) => {
                const specs = [...form.specs];
                specs[idx] = { ...specs[idx], key: e.target.value };
                setForm({ ...form, specs });
              }}
            />
            <input
              placeholder="Value"
              value={s.value}
              onChange={(e) => {
                const specs = [...form.specs];
                specs[idx] = { ...specs[idx], value: e.target.value };
                setForm({ ...form, specs });
              }}
            />
            <button
              type="button"
              className="btn danger"
              onClick={() => setForm({ ...form, specs: form.specs.filter((_, i) => i !== idx) })}
            >
              Remove
            </button>
          </div>
        ))}
        <button type="button" className="btn secondary" onClick={() => setForm({ ...form, specs: [...form.specs, { key: '', value: '' }] })}>
          Add Spec
        </button>

        <button className="btn" type="submit">Save Product</button>
      </form>
    </div>
  );
}

export default AdminAddProduct;
