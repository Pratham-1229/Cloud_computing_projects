import React from 'react';

function CartItem({ item, onUpdate, onRemove }) {
  const id = item.product?._id || item.product;
  return (
    <div className="cart-item">
      <img src={item.image} alt={item.name} className="cart-item-image" />
      <div className="cart-item-content">
        <h4>{item.name}</h4>
        <p>${item.price.toFixed(2)}</p>
        <div className="qty-row">
          <button onClick={() => onUpdate(id, Math.max(1, item.quantity - 1))}>-</button>
          <span>{item.quantity}</span>
          <button onClick={() => onUpdate(id, item.quantity + 1)}>+</button>
        </div>
        {item.stock && item.quantity >= item.stock && <p className="warning-text">Stock limit reached</p>}
      </div>
      <button className="btn danger" onClick={() => onRemove(id)}>
        Remove
      </button>
    </div>
  );
}

export default CartItem;
