import React from 'react';
import { Link } from 'react-router-dom';
import StarRating from './StarRating';

function ProductCard({ product, onAddToCart }) {
  const discounted = product.discount > 0;

  return (
    <div className="product-card">
      <Link to={`/product/${product.slug}`}>
        <img src={product.thumbnail} alt={product.name} className="product-image" />
      </Link>
      <div className="product-content">
        <div className="small muted">{product.category}</div>
        <h3>{product.name}</h3>
        <StarRating value={product.rating} />
        <div className="price-row">
          <span className={`price ${discounted ? 'discounted' : ''}`}>${product.price.toFixed(2)}</span>
          {discounted && <span className="original-price">${product.originalPrice.toFixed(2)}</span>}
        </div>
        {product.stock <= 0 ? (
          <button className="btn danger" disabled>
            Out of Stock
          </button>
        ) : (
          <button className="btn" onClick={() => onAddToCart && onAddToCart(product)}>
            Add to Cart
          </button>
        )}
      </div>
    </div>
  );
}

export default ProductCard;
