import React, { useEffect, useState } from "react";
import { Plus, Trash2, Eye, ShoppingCart, X, PlusCircle, MinusCircle } from "lucide-react";
import toast from "react-hot-toast";
import { getOrders, createOrder, deleteOrder, getProducts, getCustomers } from "../api";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [saving, setSaving] = useState(false);

  // Create order form state
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [orderItems, setOrderItems] = useState([{ product_id: "", quantity: 1 }]);

  const load = () =>
    Promise.all([getOrders(), getProducts(), getCustomers()])
      .then(([o, p, c]) => { setOrders(o.reverse()); setProducts(p); setCustomers(c); })
      .finally(() => setLoading(false));

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setSelectedCustomer("");
    setOrderItems([{ product_id: "", quantity: 1 }]);
    setShowCreate(true);
  };

  const addItem = () => setOrderItems([...orderItems, { product_id: "", quantity: 1 }]);
  const removeItem = (i) => setOrderItems(orderItems.filter((_, idx) => idx !== i));
  const updateItem = (i, field, value) => {
    const updated = [...orderItems];
    updated[i] = { ...updated[i], [field]: value };
    setOrderItems(updated);
  };

  const calcTotal = () => {
    return orderItems.reduce((sum, item) => {
      const p = products.find((pr) => pr.id === Number(item.product_id));
      if (!p || !item.quantity) return sum;
      return sum + p.price * Number(item.quantity);
    }, 0);
  };

  const handleCreateOrder = async () => {
    if (!selectedCustomer) { toast.error("Select a customer"); return; }
    const validItems = orderItems.filter((i) => i.product_id && i.quantity > 0);
    if (validItems.length === 0) { toast.error("Add at least one product"); return; }

    setSaving(true);
    try {
      await createOrder({
        customer_id: Number(selectedCustomer),
        items: validItems.map((i) => ({ product_id: Number(i.product_id), quantity: Number(i.quantity) })),
      });
      toast.success("Order placed!");
      setShowCreate(false);
      load();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Cancel this order? Stock will be restored.")) return;
    try {
      await deleteOrder(id);
      toast.success("Order cancelled");
      load();
    } catch (err) {
      toast.error(err.message);
    }
  };

  const fmtDate = (d) => new Date(d).toLocaleDateString("en-IN", { day: "2-digit", month: "short", year: "numeric" });

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Orders</h1>
          <p className="page-subtitle">{orders.length} orders total</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}>
          <Plus size={15} /> New Order
        </button>
      </div>

      <div className="card">
        {loading ? (
          <div className="loading-wrap"><div className="spinner" /><span>Loading…</span></div>
        ) : orders.length === 0 ? (
          <div className="empty-state">
            <ShoppingCart size={40} className="empty-icon" />
            <p className="empty-title">No orders yet</p>
            <p className="empty-desc">Create your first order</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Order #</th>
                  <th>Customer</th>
                  <th>Items</th>
                  <th>Total</th>
                  <th>Date</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="td-mono" style={{ color: "var(--accent2)" }}>#{o.id}</td>
                    <td style={{ fontWeight: 500 }}>{o.customer?.full_name ?? "—"}</td>
                    <td>
                      <span className="badge badge-indigo">{o.items?.length ?? 0} item{o.items?.length !== 1 ? "s" : ""}</span>
                    </td>
                    <td className="td-mono" style={{ color: "var(--accent)" }}>${o.total_amount.toFixed(2)}</td>
                    <td style={{ color: "var(--text2)" }}>{fmtDate(o.created_at)}</td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setShowDetail(o)} title="View Details">
                          <Eye size={13} />
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDelete(o.id)} title="Cancel Order">
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Create Order Modal */}
      {showCreate && (
        <div className="modal-overlay" onClick={() => setShowCreate(false)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">New Order</h2>
              <button className="modal-close" onClick={() => setShowCreate(false)}><X size={18} /></button>
            </div>

            <div className="form-group">
              <label className="form-label">Customer</label>
              <select className="form-select" value={selectedCustomer} onChange={(e) => setSelectedCustomer(e.target.value)}>
                <option value="">Select customer…</option>
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>{c.full_name} — {c.email}</option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: 8 }}>
              <label className="form-label">Products</label>
              {orderItems.map((item, i) => (
                <div key={i} className="order-item-row">
                  <select className="form-select" value={item.product_id} onChange={(e) => updateItem(i, "product_id", e.target.value)}>
                    <option value="">Select product…</option>
                    {products.map((p) => (
                      <option key={p.id} value={p.id} disabled={p.quantity === 0}>
                        {p.name} (${p.price.toFixed(2)}) — stock: {p.quantity}
                      </option>
                    ))}
                  </select>
                  <input
                    className="form-input"
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => updateItem(i, "quantity", e.target.value)}
                    placeholder="Qty"
                  />
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => removeItem(i)}
                    disabled={orderItems.length === 1}
                    style={{ padding: "5px 8px" }}
                  >
                    <MinusCircle size={14} />
                  </button>
                </div>
              ))}
              <button className="btn btn-ghost btn-sm" onClick={addItem} style={{ marginTop: 4 }}>
                <PlusCircle size={14} /> Add Product
              </button>
            </div>

            <div className="order-total-bar">
              <span className="total-label">Order Total</span>
              <span className="total-amount">${calcTotal().toFixed(2)}</span>
            </div>

            <div className="form-actions">
              <button className="btn btn-ghost" onClick={() => setShowCreate(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreateOrder} disabled={saving}>
                {saving ? "Placing…" : "Place Order"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={() => setShowDetail(null)}>
          <div className="modal modal-lg" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">Order #{showDetail.id}</h2>
              <button className="modal-close" onClick={() => setShowDetail(null)}><X size={18} /></button>
            </div>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
              <div>
                <p className="form-label">Customer</p>
                <p style={{ fontWeight: 600 }}>{showDetail.customer?.full_name}</p>
                <p style={{ color: "var(--text2)", fontSize: 12 }}>{showDetail.customer?.email}</p>
              </div>
              <div>
                <p className="form-label">Date</p>
                <p>{fmtDate(showDetail.created_at)}</p>
              </div>
            </div>

            <p className="form-label" style={{ marginBottom: 8 }}>Items</p>
            <div className="card order-detail-items">
              <table>
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>SKU</th>
                    <th>Qty</th>
                    <th>Unit Price</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {showDetail.items?.map((item) => (
                    <tr key={item.id}>
                      <td>{item.product?.name ?? "—"}</td>
                      <td className="td-mono" style={{ color: "var(--text2)" }}>{item.product?.sku ?? "—"}</td>
                      <td>{item.quantity}</td>
                      <td className="td-mono">${item.unit_price.toFixed(2)}</td>
                      <td className="td-mono" style={{ color: "var(--accent)" }}>${(item.unit_price * item.quantity).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="order-total-bar" style={{ marginTop: 14 }}>
              <span className="total-label">Total</span>
              <span className="total-amount">${showDetail.total_amount.toFixed(2)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
