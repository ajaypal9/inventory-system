import React, { useEffect, useState } from "react";
import { Package, Users, ShoppingCart, AlertTriangle } from "lucide-react";
import { getDashboard, getOrders } from "../api";

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getDashboard(), getOrders()])
      .then(([s, o]) => {
        setStats(s);
        setRecentOrders(o.slice(-5).reverse());
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="loading-wrap">
        <div className="spinner" />
        <span>Loading dashboard…</span>
      </div>
    );
  }

  const STAT_CARDS = [
    { label: "Products", value: stats?.total_products ?? 0, icon: Package, color: "green", iconClass: "stat-icon-green" },
    { label: "Customers", value: stats?.total_customers ?? 0, icon: Users, color: "indigo", iconClass: "stat-icon-indigo" },
    { label: "Orders", value: stats?.total_orders ?? 0, icon: ShoppingCart, color: "pink", iconClass: "stat-icon-pink" },
    { label: "Low Stock", value: stats?.low_stock_products?.length ?? 0, icon: AlertTriangle, color: "yellow", iconClass: "stat-icon-yellow" },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Inventory overview at a glance</p>
        </div>
      </div>

      <div className="stats-grid">
        {STAT_CARDS.map(({ label, value, icon: Icon, color, iconClass }) => (
          <div key={label} className={`stat-card stat-${color}`}>
            <div className={`stat-icon ${iconClass}`}>
              <Icon size={16} />
            </div>
            <div className="stat-value">{value}</div>
            <div className="stat-label">{label}</div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        {/* Low Stock */}
        <div className="card">
          <div className="section-title">
            <AlertTriangle size={14} style={{ color: "var(--warn)" }} />
            Low Stock Products
          </div>
          {stats?.low_stock_products?.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">All good!</p>
              <p className="empty-desc">No products below threshold</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Qty</th>
                  </tr>
                </thead>
                <tbody>
                  {stats?.low_stock_products?.map((p) => (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td className="td-mono">{p.sku}</td>
                      <td>
                        <span className={`badge ${p.quantity === 0 ? "badge-red" : "badge-yellow"}`}>
                          {p.quantity}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Recent Orders */}
        <div className="card">
          <div className="section-title">
            <ShoppingCart size={14} style={{ color: "var(--accent2)" }} />
            Recent Orders
          </div>
          {recentOrders.length === 0 ? (
            <div className="empty-state">
              <p className="empty-title">No orders yet</p>
              <p className="empty-desc">Orders will appear here</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Customer</th>
                    <th>Total</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="td-mono">#{o.id}</td>
                      <td>{o.customer?.full_name ?? "—"}</td>
                      <td className="td-mono" style={{ color: "var(--accent)" }}>
                        ${o.total_amount.toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
