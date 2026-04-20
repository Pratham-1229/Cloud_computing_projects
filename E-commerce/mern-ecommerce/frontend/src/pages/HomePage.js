import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { apiRequest } from '../api';
import ProductGrid from '../components/ProductGrid';
import { useCart } from '../context/CartContext';

const categories = [
  'Electronics',
  'Clothing',
  'Books',
  'Home & Kitchen',
  'Sports',
  'Beauty',
  'Toys',
  'Automotive',
];

function HomePage() {
  const [featured, setFeatured] = useState([]);
  const [latest, setLatest] = useState([]);
  const { addToCart } = useCart();

  useEffect(() => {
    const load = async () => {
      const [featuredRes, latestRes] = await Promise.all([
        apiRequest('/products/featured/list?limit=8'),
        apiRequest('/products?limit=8&sort=newest'),
      ]);

      setFeatured(featuredRes.data.products || []);
      setLatest(latestRes.data.products || []);
    };

    load();
  }, []);

  return (
    <div>
      <section className="hero-banner">
        <h1>Discover Smart Deals, Daily</h1>
        <p>Shop premium picks across every category with fast and secure checkout.</p>
        <Link className="btn" to="/shop">
          Shop Now
        </Link>
      </section>

      <section className="quick-links-row">
        {categories.map((c) => (
          <Link key={c} className="category-card" to={`/shop?category=${encodeURIComponent(c)}`}>
            <span>{c}</span>
          </Link>
        ))}
      </section>

      <section>
        <div className="section-head">
          <h2>Featured Products</h2>
        </div>
        <div className="horizontal-scroll">
          {featured.map((product) => (
            <div key={product._id} className="horizontal-item">
              <ProductGrid products={[product]} onAddToCart={addToCart} />
            </div>
          ))}
        </div>
      </section>

      <section>
        <div className="section-head">
          <h2>New Arrivals</h2>
        </div>
        <ProductGrid products={latest} onAddToCart={addToCart} />
      </section>

      <section className="promo-row">
        <div className="promo-card">Mega Sale Weekend - Up to 40% Off</div>
        <div className="promo-card">Free Shipping on Orders Above $50</div>
      </section>

      <section className="newsletter">
        <h3>Newsletter Signup</h3>
        <p>Get updates on latest arrivals and exclusive offers.</p>
        <form className="newsletter-form" onSubmit={(e) => e.preventDefault()}>
          <input type="email" placeholder="Enter your email" required />
          <button className="btn" type="submit">
            Subscribe
          </button>
        </form>
      </section>
    </div>
  );
}

export default HomePage;
