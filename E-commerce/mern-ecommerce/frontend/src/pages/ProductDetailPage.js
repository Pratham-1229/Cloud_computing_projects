import React, { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import StarRating from '../components/StarRating';
import ReviewForm from '../components/ReviewForm';
import ProductGrid from '../components/ProductGrid';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';

function ProductDetailPage() {
  const { slug } = useParams();
  const { token, isAuthenticated } = useAuth();
  const { addToCart } = useCart();
  const [product, setProduct] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [related, setRelated] = useState([]);
  const [activeImage, setActiveImage] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [tab, setTab] = useState('description');

  const load = async () => {
    const res = await apiRequest(`/products/slug/${slug}`);
    setProduct(res.data.product);
    setReviews(res.data.reviews || []);
    setRelated(res.data.relatedProducts || []);
    setActiveImage(res.data.product.thumbnail);
  };

  useEffect(() => {
    load();
  }, [slug]);

  const ratingBreakdown = useMemo(() => {
    const map = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
    reviews.forEach((r) => {
      map[r.rating] += 1;
    });
    return map;
  }, [reviews]);

  const submitReview = async (payload) => {
    await apiRequest(`/products/${product._id}/reviews`, {
      method: 'POST',
      token,
      body: payload,
    });
    await load();
  };

  const addWishlist = async () => {
    await apiRequest(`/users/wishlist/${product._id}`, { method: 'POST', token });
    await apiRequest('/auth/me', { token });
  };

  if (!product) return <p>Loading...</p>;

  const maxQty = Math.min(product.stock || 1, 10);

  return (
    <div>
      <div className="detail-layout">
        <div>
          <img src={activeImage} alt={product.name} className="detail-main-image" />
          <div className="thumb-strip">
            {product.images?.map((img) => (
              <button key={img} onClick={() => setActiveImage(img)}>
                <img src={img} alt="thumb" className="thumb" />
              </button>
            ))}
          </div>
        </div>

        <div>
          <div className="breadcrumb">{product.category} / {product.brand || 'Brand'}</div>
          <h1>{product.name}</h1>
          <StarRating value={product.rating} />
          <p className="muted">{product.numReviews} reviews</p>
          <div className="price-row">
            <span className="price discounted">${product.price.toFixed(2)}</span>
            {product.discount > 0 && <span className="original-price">${product.originalPrice.toFixed(2)}</span>}
            {product.discount > 0 && <span className="badge discount">-{product.discount}%</span>}
          </div>
          <p>{product.stock > 0 ? `In Stock (${product.stock} left)` : 'Out of Stock'}</p>

          <div className="qty-row">
            <label>Qty</label>
            <select value={quantity} onChange={(e) => setQuantity(Number(e.target.value))}>
              {Array.from({ length: maxQty }, (_, i) => i + 1).map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>
          </div>

          <div className="action-row">
            <button className="btn" disabled={product.stock <= 0} onClick={() => addToCart(product, quantity)}>
              Add to Cart
            </button>
            <button className="btn secondary" disabled={!isAuthenticated} onClick={addWishlist}>
              Add to Wishlist
            </button>
          </div>

          <table className="spec-table">
            <tbody>
              {product.specs?.map((spec, idx) => (
                <tr key={idx}>
                  <td>{spec.key}</td>
                  <td>{spec.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tabs">
        <button className={tab === 'description' ? 'active' : ''} onClick={() => setTab('description')}>
          Description
        </button>
        <button className={tab === 'specs' ? 'active' : ''} onClick={() => setTab('specs')}>
          Specs
        </button>
        <button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>
          Reviews
        </button>
      </div>

      {tab === 'description' && <p>{product.description}</p>}
      {tab === 'specs' && (
        <ul>
          {product.specs?.map((s, i) => (
            <li key={i}>{s.key}: {s.value}</li>
          ))}
        </ul>
      )}
      {tab === 'reviews' && (
        <div>
          <div className="rating-breakdown">
            {Object.keys(ratingBreakdown)
              .reverse()
              .map((k) => (
                <div key={k}>{k}★ - {ratingBreakdown[k]}</div>
              ))}
          </div>

          {reviews.map((r) => (
            <div key={r._id} className="review-card">
              <h4>{r.title}</h4>
              <StarRating value={r.rating} />
              <p className="muted">{r.name}</p>
              <p>{r.comment}</p>
            </div>
          ))}

          {isAuthenticated ? (
            <ReviewForm onSubmit={submitReview} />
          ) : (
            <p>
              <Link to="/login">Login</Link> to write a review.
            </p>
          )}
        </div>
      )}

      <section>
        <h3>Related Products</h3>
        <ProductGrid products={related} onAddToCart={addToCart} />
      </section>
    </div>
  );
}

export default ProductDetailPage;
