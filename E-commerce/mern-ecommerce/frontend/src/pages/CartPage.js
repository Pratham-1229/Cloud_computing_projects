import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import CartItem from '../components/CartItem';
import OrderSummary from '../components/OrderSummary';
import { useCart } from '../context/CartContext';

function CartPage() {
  const { items, updateQty, removeFromCart, totalPrice } = useCart();
  const navigate = useNavigate();

  if (!items.length) {
    return (
      <div className="empty-state">
        <h2>Your cart is empty</h2>
        <Link className="btn" to="/shop">
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-layout">
      <section>
        <h2>Shopping Cart</h2>
        {items.map((item, idx) => (
          <CartItem key={`${item.product}-${idx}`} item={item} onUpdate={updateQty} onRemove={removeFromCart} />
        ))}
      </section>
      <OrderSummary subtotal={totalPrice} onCheckout={() => navigate('/checkout')} />
    </div>
  );
}

export default CartPage;
