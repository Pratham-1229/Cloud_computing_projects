import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { apiRequest } from '../api';
import { useAuth } from '../context/AuthContext';

function OrderConfirmPage() {
  const { id } = useParams();
  const { token } = useAuth();
  const [order, setOrder] = useState(null);
  const [phase, setPhase] = useState('Order Confirmed');

  useEffect(() => {
    const load = async () => {
      const res = await apiRequest(`/orders/${id}`, { token });
      setOrder(res.data.order);
    };
    load();

    const t1 = setTimeout(() => setPhase('Processing'), 2000);
    const t2 = setTimeout(() => setPhase('Shipped'), 5000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [id, token]);

  if (!order) return <p>Loading...</p>;

  return (
    <div className="confirm-page">
      <div className="checkmark-wrap">
        <div className="checkmark" />
      </div>
      <h2>Order Successful</h2>
      <h3>{order.orderNumber}</h3>
      <p>{phase}</p>
      <p>Total: ${order.totalAmount.toFixed(2)}</p>
      <div className="button-row">
        <Link to={`/orders/${order._id}`} className="btn secondary">
          Track Order
        </Link>
        <Link to="/shop" className="btn">
          Continue Shopping
        </Link>
      </div>
    </div>
  );
}

export default OrderConfirmPage;
