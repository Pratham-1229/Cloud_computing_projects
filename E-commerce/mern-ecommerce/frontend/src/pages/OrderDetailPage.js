import React, { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';

function OrderDetailPage() {
  const { id } = useParams();
  const { currentOrder: order, fetchOrderById, cancelOrder } = useOrders();

  useEffect(() => {
    fetchOrderById(id);
  }, [id]);

  if (!order) return <p>Loading...</p>;

  return (
    <div>
      <h2>{order.orderNumber}</h2>
      <p>{new Date(order.createdAt).toLocaleString()}</p>
      <div className="timeline">
        {['placed', 'confirmed', 'processing', 'shipped', 'delivered'].map((s) => (
          <span key={s} className={`timeline-step ${order.orderStatus === s ? 'active' : ''}`}>
            {s}
          </span>
        ))}
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Item</th>
            <th>Qty</th>
            <th>Price</th>
          </tr>
        </thead>
        <tbody>
          {order.items.map((i, idx) => (
            <tr key={idx}>
              <td className="item-cell"><img src={i.image} alt={i.name} /> {i.name}</td>
              <td>{i.quantity}</td>
              <td>${i.price.toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <p>Shipping: {order.shippingAddress?.street}, {order.shippingAddress?.city}</p>
      <p>Payment: {order.paymentMethod}</p>
      <p>Total: ${order.totalAmount.toFixed(2)}</p>

      {order.orderStatus === 'placed' && (
        <button className="btn danger" onClick={() => cancelOrder(order._id)}>
          Cancel Order
        </button>
      )}
    </div>
  );
}

export default OrderDetailPage;
