import React, { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import Spinner from '../components/Spinner';

function formatCardNumber(value) {
  return value
    .replace(/\D/g, '')
    .slice(0, 16)
    .replace(/(.{4})/g, '$1 ')
    .trim();
}

function formatExpiry(value) {
  return value
    .replace(/\D/g, '')
    .slice(0, 4)
    .replace(/(\d{2})(\d{1,2})/, '$1/$2');
}

function CheckoutPage() {
  const [step, setStep] = useState(1);
  const [address, setAddress] = useState({ street: '', city: '', state: '', zipCode: '', country: '' });
  const [payment, setPayment] = useState({ cardNumber: '', expiry: '', cvv: '' });
  const { items, totalPrice, clearCart } = useCart();
  const { placeOrder, loading } = useOrders();
  const navigate = useNavigate();

  const totals = useMemo(() => {
    const shipping = totalPrice > 50 ? 0 : 5.99;
    const tax = totalPrice * 0.08;
    return {
      subtotal: totalPrice,
      shipping,
      tax,
      total: totalPrice + shipping + tax,
    };
  }, [totalPrice]);

  const submit = async () => {
    const res = await placeOrder({
      shippingAddress: address,
      paymentMethod: 'Simulated Payment',
    });
    await clearCart();
    navigate(`/order-confirm/${res.data.order._id}`);
  };

  return (
    <div>
      <Spinner show={loading} />
      <h2>Checkout</h2>
      <div className="stepper">
        {[1, 2, 3].map((s) => (
          <div key={s} className={`step ${s <= step ? 'active' : ''}`}>
            Step {s}
          </div>
        ))}
      </div>

      {step === 1 && (
        <div className="form-grid">
          <input placeholder="Street" value={address.street} onChange={(e) => setAddress({ ...address, street: e.target.value })} />
          <input placeholder="City" value={address.city} onChange={(e) => setAddress({ ...address, city: e.target.value })} />
          <input placeholder="State" value={address.state} onChange={(e) => setAddress({ ...address, state: e.target.value })} />
          <input placeholder="Zip" value={address.zipCode} onChange={(e) => setAddress({ ...address, zipCode: e.target.value })} />
          <input placeholder="Country" value={address.country} onChange={(e) => setAddress({ ...address, country: e.target.value })} />
          <button className="btn" onClick={() => setStep(2)}>
            Continue to Review
          </button>
        </div>
      )}

      {step === 2 && (
        <div>
          <h3>Order Review</h3>
          {items.map((item, idx) => (
            <div key={idx} className="checkout-item">
              <img src={item.image} alt={item.name} />
              <p>{item.name}</p>
              <p>{item.quantity} x ${item.price.toFixed(2)}</p>
            </div>
          ))}
          <p>Subtotal: ${totals.subtotal.toFixed(2)}</p>
          <p>Shipping: ${totals.shipping.toFixed(2)}</p>
          <p>Tax: ${totals.tax.toFixed(2)}</p>
          <p>Total: ${totals.total.toFixed(2)}</p>
          <Link to="/cart">Edit cart</Link>
          <button className="btn" onClick={() => setStep(3)}>
            Continue to Payment
          </button>
        </div>
      )}

      {step === 3 && (
        <div className="form-grid">
          <div className="payment-badge">Secured Simulation Mode</div>
          <input
            placeholder="Card Number"
            value={payment.cardNumber}
            onChange={(e) => setPayment({ ...payment, cardNumber: formatCardNumber(e.target.value) })}
          />
          <input
            placeholder="MM/YY"
            value={payment.expiry}
            onChange={(e) => setPayment({ ...payment, expiry: formatExpiry(e.target.value) })}
          />
          <input
            placeholder="CVV"
            value={payment.cvv}
            onChange={(e) => setPayment({ ...payment, cvv: e.target.value.replace(/\D/g, '').slice(0, 3) })}
          />
          <button className="btn" onClick={submit}>
            Place Order
          </button>
        </div>
      )}
    </div>
  );
}

export default CheckoutPage;
