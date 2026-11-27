import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Download, Plus, ShieldCheck, Trash2 } from 'lucide-react';
import { apiRequest, formatDate, formatINR } from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function AdminDashboard() {
  const { addToast } = useAuth();
  const [tab, setTab] = useState('overview');
  const [stats, setStats] = useState(null);
  const [businesses, setBusinesses] = useState([]);
  const [products, setProducts] = useState([]);
  const [negotiations, setNegotiations] = useState([]);
  const [orders, setOrders] = useState([]);
  const [categories, setCategories] = useState([]);
  const [users, setUsers] = useState([]);

  const [newCat, setNewCat] = useState({ name: '', description: '' });

  const loadAll = async () => {
    try {
      const [s, b, p, n, o, c, u] = await Promise.all([
        apiRequest('/admin/stats'),
        apiRequest('/admin/businesses'),
        apiRequest('/admin/products'),
        apiRequest('/admin/negotiations'),
        apiRequest('/admin/orders'),
        apiRequest('/categories'),
        apiRequest('/admin/users'),
      ]);
      setStats(s);
      setBusinesses(b);
      setProducts(p);
      setNegotiations(n);
      setOrders(o);
      setCategories(c);
      setUsers(u);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const verifyBusiness = async (id, status) => {
    try {
      const updated = await apiRequest(`/admin/businesses/${id}/verify`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      });
      setBusinesses((prev) => prev.map((b) => (b._id === id ? { ...b, ...updated } : b)));
      addToast(`Business marked ${status}.`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const clearReports = async (id) => {
    try {
      const updated = await apiRequest(`/admin/businesses/${id}/clear-reports`, { method: 'PUT' });
      setBusinesses((prev) => prev.map((b) => (b._id === id ? { ...b, reports: updated.reports } : b)));
      addToast('Reports cleared.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const approveProduct = async (id, approvalStatus) => {
    try {
      const updated = await apiRequest(`/admin/products/${id}/approval`, {
        method: 'PUT',
        body: JSON.stringify({ approvalStatus }),
      });
      setProducts((prev) => prev.map((p) => (p._id === id ? { ...p, ...updated } : p)));
      addToast(`Product ${approvalStatus}.`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const toggleUser = async (id) => {
    try {
      const updated = await apiRequest(`/admin/users/${id}/toggle`, { method: 'PUT' });
      setUsers((prev) => prev.map((u) => (u._id === id ? updated : u)));
      addToast(`User ${updated.isActive ? 'activated' : 'suspended'}.`);
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const addCategory = async (e) => {
    e.preventDefault();
    try {
      const cat = await apiRequest('/categories', {
        method: 'POST',
        body: JSON.stringify(newCat),
      });
      setCategories((prev) => [...prev, cat]);
      setNewCat({ name: '', description: '' });
      addToast('Category added.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const deleteCategory = async (id) => {
    try {
      await apiRequest(`/categories/${id}`, { method: 'DELETE' });
      setCategories((prev) => prev.filter((c) => c._id !== id));
      addToast('Category deleted.');
    } catch (err) {
      addToast(err.message, 'error');
    }
  };

  const exportCsvReport = () => {
    const rows = [
      ['OrderNumber', 'Product', 'Buyer', 'Seller', 'Quantity', 'FinalPrice', 'TotalAmount', 'Status', 'Date'],
      ...orders.map((o) => [
        o.orderNumber,
        o.productId?.name || '',
        o.buyerId?.businessId?.businessName || o.buyerId?.name || '',
        o.sellerId?.businessId?.businessName || o.sellerId?.name || '',
        `${o.quantity} ${o.unit}`,
        o.finalPrice,
        o.totalAmount,
        o.status,
        formatDate(o.createdAt),
      ]),
    ];
    const csv = rows.map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `dealbridge-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    addToast('Platform CSV report downloaded!');
  };

  const tabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'businesses', label: `Businesses (${businesses.length})` },
    { id: 'products', label: `Products (${products.length})` },
    { id: 'negotiations', label: `Negotiations (${negotiations.length})` },
    { id: 'orders', label: `Orders (${orders.length})` },
    { id: 'categories', label: `Categories (${categories.length})` },
    { id: 'users', label: `Users (${users.length})` },
  ];

  return (
    <div className="page-shell">
      <div className="container">
        <div className="section-head">
          <div>
            <span className="badge badge-gold">Module 10 · Platform Governance</span>
            <h1 style={{ fontSize: '2.4rem', marginTop: 10 }}>DealBridge Admin Command Center</h1>
            <p className="section-sub">
              Verify businesses, moderate product listings, monitor active price negotiations, and generate audit reports.
            </p>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={exportCsvReport}>
            <Download size={15} /> Export Orders CSV Report
          </button>
        </div>

        {stats && (
          <div className="kpi-grid">
            <div className="kpi-card">
              <span className="kpi-label">Registered Businesses</span>
              <div className="kpi-value">{stats.totalBusinesses}</div>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {stats.totalBuyers} Buyers · {stats.totalSellers} Sellers
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Products / Pending</span>
              <div className="kpi-value">{stats.totalProducts}</div>
              <span style={{ fontSize: '0.78rem', color: 'var(--amber-400)' }}>
                {stats.pendingProducts} awaiting approval
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">RFQs & Negotiations</span>
              <div className="kpi-value">{stats.totalQuotations} / {stats.totalNegotiations}</div>
              <span style={{ fontSize: '0.78rem', color: 'var(--gold-400)' }}>
                {stats.activeNegotiations} active talks
              </span>
            </div>
            <div className="kpi-card">
              <span className="kpi-label">Confirmed GMV</span>
              <div className="kpi-value mono" style={{ fontSize: '1.65rem', color: 'var(--emerald-400)' }}>
                {formatINR(stats.totalVolume)}
              </div>
              <span style={{ fontSize: '0.78rem', color: 'var(--ink-muted)' }}>
                {stats.totalOrders} total orders
              </span>
            </div>
          </div>
        )}

        <div className="tab-bar">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              className={`tab-btn ${tab === t.id ? 'active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {tab === t.id && <motion.span layoutId="admin-tab" className="tab-pill" />}
              {t.label}
            </button>
          ))}
        </div>

        {tab === 'overview' && stats && (
          <div className="compare-split">
            <div className="card">
              <h2 style={{ fontSize: '1.45rem', marginBottom: 14 }}>Recent Negotiations</h2>
              {stats.recentNegotiations?.map((n) => (
                <div key={n._id} className="neg-list-item" style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong>{n.productId?.name}</strong>
                    <span className="badge badge-gold">{n.status}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {n.negotiationCode} · {n.buyerId?.name} ↔ {n.sellerId?.name} · {formatINR(n.currentOfferPrice)}/{n.productId?.unit}
                  </div>
                </div>
              ))}
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.45rem', marginBottom: 14 }}>Recent Confirmed Orders</h2>
              {stats.recentOrders?.map((o) => (
                <div key={o._id} className="neg-list-item" style={{ marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <strong className="mono">{o.orderNumber}</strong>
                    <span className="badge badge-emerald">{o.status}</span>
                  </div>
                  <div style={{ fontSize: '0.82rem', color: 'var(--ink-secondary)', marginTop: 4 }}>
                    {o.productId?.name} · {formatINR(o.totalAmount)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab === 'businesses' && (
          <div className="card">
            <div className="table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Business</th>
                    <th>Owner & Role</th>
                    <th>City / GSTIN</th>
                    <th>Status</th>
                    <th>Reports</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {businesses.map((b) => (
                    <tr key={b._id}>
                      <td>
                        <strong>{b.businessName}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{b.businessType}</div>
                      </td>
                      <td>
                        <div>{b.ownerName}</div>
                        <div style={{ fontSize: '0.76rem', color: 'var(--gold-400)' }}>{b.userId?.role}</div>
                      </td>
                      <td>
                        <div>{b.city}, {b.state}</div>
                        <div className="mono" style={{ fontSize: '0.75rem', color: 'var(--ink-muted)' }}>{b.gstNumber || 'No GST'}</div>
                      </td>
                      <td>
                        <span className={`badge ${b.verificationStatus === 'verified' ? 'badge-emerald' : b.verificationStatus === 'rejected' ? 'badge-crimson' : 'badge-amber'}`}>
                          {b.verificationStatus}
                        </span>
                      </td>
                      <td>
                        {b.reports?.length > 0 ? (
                          <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                            <span className="badge badge-crimson">{b.reports.length} Report(s)</span>
                            <button type="button" className="btn btn-ghost btn-sm" onClick={() => clearReports(b._id)}>Clear</button>
                          </div>
                        ) : (
                          <span className="badge badge-muted">Clean</span>
                        )}
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-emerald btn-sm" onClick={() => verifyBusiness(b._id, 'verified')}>
                            <ShieldCheck size={13} /> Verify
                          </button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => verifyBusiness(b._id, 'rejected')}>
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'products' && (
          <div className="card">
            <div className="table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Supplier</th>
                    <th>Price</th>
                    <th>Status</th>
                    <th>Approval</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p._id}>
                      <td>
                        <strong>{p.name}</strong>
                        <div style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{p.category}</div>
                      </td>
                      <td>{p.businessId?.businessName || p.sellerId?.name}</td>
                      <td className="mono">{formatINR(p.expectedPrice)}/{p.unit}</td>
                      <td>
                        <span className={`badge ${p.approvalStatus === 'approved' ? 'badge-emerald' : p.approvalStatus === 'pending' ? 'badge-amber' : 'badge-crimson'}`}>
                          {p.approvalStatus}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button type="button" className="btn btn-emerald btn-sm" onClick={() => approveProduct(p._id, 'approved')}>Approve</button>
                          <button type="button" className="btn btn-danger btn-sm" onClick={() => approveProduct(p._id, 'rejected')}>Reject</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'negotiations' && (
          <div className="card">
            <div className="table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Code</th>
                    <th>Product</th>
                    <th>Buyer</th>
                    <th>Seller</th>
                    <th>Initial → Current</th>
                    <th>Rounds</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {negotiations.map((n) => (
                    <tr key={n._id}>
                      <td className="mono">{n.negotiationCode}</td>
                      <td>{n.productId?.name}</td>
                      <td>{n.buyerId?.businessId?.businessName || n.buyerId?.name}</td>
                      <td>{n.sellerId?.businessId?.businessName || n.sellerId?.name}</td>
                      <td className="mono">{formatINR(n.initialPrice)} → {formatINR(n.finalPrice || n.currentOfferPrice)}</td>
                      <td className="mono">{n.history?.length}</td>
                      <td><span className="badge badge-gold">{n.status}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'orders' && (
          <div className="card">
            <div className="table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Order ID</th>
                    <th>Product</th>
                    <th>Buyer</th>
                    <th>Seller</th>
                    <th>Total</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {orders.map((o) => (
                    <tr key={o._id}>
                      <td className="mono">{o.orderNumber}</td>
                      <td>{o.productId?.name}</td>
                      <td>{o.buyerId?.businessId?.businessName || o.buyerId?.name}</td>
                      <td>{o.sellerId?.businessId?.businessName || o.sellerId?.name}</td>
                      <td className="mono">{formatINR(o.totalAmount)}</td>
                      <td><span className="badge badge-emerald">{o.status}</span></td>
                      <td>{formatDate(o.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === 'categories' && (
          <div className="compare-split">
            <div className="card">
              <h2 style={{ fontSize: '1.45rem', marginBottom: 14 }}>Add Product Category</h2>
              <form onSubmit={addCategory} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                <div className="field">
                  <label htmlFor="cat-name">Category Name</label>
                  <input id="cat-name" className="input" value={newCat.name} onChange={(e) => setNewCat({ ...newCat, name: e.target.value })} required />
                </div>
                <div className="field">
                  <label htmlFor="cat-desc">Description</label>
                  <textarea id="cat-desc" className="textarea" value={newCat.description} onChange={(e) => setNewCat({ ...newCat, description: e.target.value })} />
                </div>
                <button type="submit" className="btn btn-primary btn-sm" style={{ width: 'fit-content' }}>
                  <Plus size={14} /> Add Category
                </button>
              </form>
            </div>

            <div className="card">
              <h2 style={{ fontSize: '1.45rem', marginBottom: 14 }}>Active Categories</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {categories.map((c) => (
                  <div key={c._id} className="neg-list-item" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <strong>{c.name}</strong>
                      <div style={{ fontSize: '0.8rem', color: 'var(--ink-secondary)' }}>{c.description}</div>
                    </div>
                    <button type="button" className="btn btn-danger btn-sm" onClick={() => deleteCategory(c._id)}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {tab === 'users' && (
          <div className="card">
            <div className="table-wrap">
              <table className="db-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email / Mobile</th>
                    <th>Role</th>
                    <th>Business</th>
                    <th>Account State</th>
                    <th>Control</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map((u) => (
                    <tr key={u._id}>
                      <td><strong>{u.name}</strong></td>
                      <td>
                        <div>{u.email}</div>
                        <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-muted)' }}>{u.mobile}</div>
                      </td>
                      <td><span className="badge badge-gold">{u.role}</span></td>
                      <td>{u.businessId?.businessName || 'Platform Admin'}</td>
                      <td>
                        <span className={`badge ${u.isActive ? 'badge-emerald' : 'badge-crimson'}`}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td>
                        {u.role !== 'admin' && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={() => toggleUser(u._id)}>
                            {u.isActive ? 'Suspend' : 'Activate'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
