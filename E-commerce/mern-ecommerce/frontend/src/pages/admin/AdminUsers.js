import React, { useEffect, useState } from 'react';
import { apiRequest } from '../../api';
import { useAuth } from '../../context/AuthContext';

function AdminUsers() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [userOrders, setUserOrders] = useState([]);

  const load = async () => {
    const res = await apiRequest('/admin/users', { token });
    setUsers(res.data.users || []);
  };

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (id) => {
    await apiRequest(`/admin/users/${id}`, { method: 'PUT', token });
    load();
  };

  const viewOrders = async (userId) => {
    const res = await apiRequest('/admin/orders', { token });
    setUserOrders((res.data.orders || []).filter((o) => o.user?._id === userId));
  };

  return (
    <div>
      <h2>Manage Users</h2>
      <table className="table">
        <thead><tr><th>Name</th><th>Email</th><th>Role</th><th>Joined</th><th>Status</th><th>Actions</th></tr></thead>
        <tbody>
          {users.map((u) => (
            <tr key={u._id}>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.role}</td>
              <td>{new Date(u.createdAt).toLocaleDateString()}</td>
              <td>{u.isActive ? 'Active' : 'Banned'}</td>
              <td>
                <button className="btn warning" onClick={() => toggleStatus(u._id)}>
                  Toggle Active
                </button>
                <button className="btn secondary" onClick={() => viewOrders(u._id)}>
                  View Orders
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {!!userOrders.length && (
        <div>
          <h3>Selected User Orders</h3>
          <ul>
            {userOrders.map((o) => (
              <li key={o._id}>{o.orderNumber} - ${o.totalAmount.toFixed(2)} - {o.orderStatus}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

export default AdminUsers;
