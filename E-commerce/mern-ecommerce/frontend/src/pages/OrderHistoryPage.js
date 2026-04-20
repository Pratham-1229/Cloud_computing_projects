import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useOrders } from '../context/OrderContext';

function OrderHistoryPage() {
  const { orders, fetchOrders } = useOrders();
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    fetchOrders();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === 'all') return orders;
    return orders.filter((o) => o.orderStatus === statusFilter);
  }, [orders, statusFilter]);

  return (
    <div>
      <h2>Order History</h2>
      <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
        <option value="all">All</option>
        <option value="placed">Placed</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>

      <table className="table">
        <thead>
          <tr>
            <th>Order #</th>
            <th>Date</th>
            <th>Items</th>
            <th>Total</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {filtered.map((order) => (
            <tr key={order._id}>
              <td>{order.orderNumber}</td>
              <td>{new Date(order.createdAt).toLocaleDateString()}</td>
              <td>{order.items.length}</td>
              <td>${order.totalAmount.toFixed(2)}</td>
              <td><span className={`status ${order.orderStatus}`}>{order.orderStatus}</span></td>
              <td>
                <Link className="btn secondary" to={`/orders/${order._id}`}>
                  View Details
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default OrderHistoryPage;
