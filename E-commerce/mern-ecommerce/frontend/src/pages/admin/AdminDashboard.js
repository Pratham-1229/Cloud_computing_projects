import React, { useEffect, useState } from 'react';
import {
  ArcElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LineElement,
  LinearScale,
  PointElement,
  Tooltip,
} from 'chart.js';
import { Doughnut, Line } from 'react-chartjs-2';
import { apiRequest } from '../../api';
import { useAuth } from '../../context/AuthContext';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip, Legend);

function AdminDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState(null);

  useEffect(() => {
    const load = async () => {
      const res = await apiRequest('/admin/stats', { token });
      setStats(res.data);
    };
    load();
  }, [token]);

  if (!stats) return <p>Loading stats...</p>;

  const revenueChart = {
    labels: stats.revenueByMonth.map((m) => m.label),
    datasets: [{ label: 'Revenue', data: stats.revenueByMonth.map((m) => m.revenue), borderColor: '#2563eb' }],
  };

  const salesChart = {
    labels: stats.salesByCategory.map((c) => c.category),
    datasets: [{ label: 'Sales', data: stats.salesByCategory.map((c) => c.revenue), backgroundColor: ['#2563eb', '#f59e0b', '#22c55e', '#ef4444', '#8b5cf6', '#0ea5e9'] }],
  };

  return (
    <div>
      <h2>Admin Dashboard</h2>
      <div className="stats-grid">
        <div className="stat-card"><h4>Total Revenue</h4><p>${stats.totalRevenue.toFixed(2)}</p></div>
        <div className="stat-card"><h4>Orders</h4><p>{stats.totalOrders}</p></div>
        <div className="stat-card"><h4>Users</h4><p>{stats.totalUsers}</p></div>
        <div className="stat-card"><h4>Products</h4><p>{stats.totalProducts}</p></div>
      </div>

      <div className="admin-charts">
        <div className="chart-card"><Line data={revenueChart} /></div>
        <div className="chart-card"><Doughnut data={salesChart} /></div>
      </div>

      <h3>Recent Orders</h3>
      <table className="table">
        <thead><tr><th>Order</th><th>User</th><th>Total</th><th>Status</th></tr></thead>
        <tbody>
          {stats.recentOrders.map((o) => (
            <tr key={o._id}><td>{o.orderNumber}</td><td>{o.user?.name}</td><td>${o.totalAmount.toFixed(2)}</td><td>{o.orderStatus}</td></tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminDashboard;
