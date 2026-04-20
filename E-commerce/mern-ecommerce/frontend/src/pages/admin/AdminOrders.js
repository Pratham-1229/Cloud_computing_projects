import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../api';
import { useAuth } from '../../context/AuthContext';

function AdminOrders() {
  const { token } = useAuth();
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('all');

  const load = async () => {
    const qs = status === 'all' ? '' : `?status=${status}`;
    const res = await apiRequest(`/admin/orders${qs}`, { token });
    setOrders(res.data.orders || []);
  };

  useEffect(() => {
    load();
  }, [status]);

  const updateStatus = async (id, orderStatus) => {
    await apiRequest(`/admin/orders/${id}/status`, {
      method: 'PUT',
      token,
      body: { orderStatus },
    });
    load();
  };

  return (
    <div>
      <h2>Manage Orders</h2>
      <select value={status} onChange={(e) => setStatus(e.target.value)}>
        <option value="all">All</option>
        <option value="placed">Placed</option>
        <option value="confirmed">Confirmed</option>
        <option value="processing">Processing</option>
        <option value="shipped">Shipped</option>
        <option value="delivered">Delivered</option>
        <option value="cancelled">Cancelled</option>
      </select>
      <table className="table">
        <thead><tr><th>Order #</th><th>Customer</th><th>Date</th><th>Total</th><th>Status</th><th>Update</th></tr></thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o._id}>
              <td>{o.orderNumber}</td>
              <td>{o.user?.name}</td>
              <td>{new Date(o.createdAt).toLocaleDateString()}</td>
              <td>${o.totalAmount.toFixed(2)}</td>
              <td>{o.orderStatus}</td>
              <td>
                <select value={o.orderStatus} onChange={(e) => updateStatus(o._id, e.target.value)}>
                  <option value="placed">placed</option>
                  <option value="confirmed">confirmed</option>
                  <option value="processing">processing</option>
                  <option value="shipped">shipped</option>
                  <option value="delivered">delivered</option>
                  <option value="cancelled">cancelled</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminOrders;
