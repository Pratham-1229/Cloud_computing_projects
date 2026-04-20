import React from 'react';
import ProductCard from './ProductCard';

function ProductGrid({ products = [], onAddToCart }) {
  if (!products.length) return <p className="muted">No products found.</p>;

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product._id} product={product} onAddToCart={onAddToCart} />
      ))}
    </div>
  );
}

export default ProductGrid;
