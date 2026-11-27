import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer no-print">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand-mark" style={{ marginBottom: 14 }}>
              <div className="brand-emblem">D</div>
              <div className="brand-text">
                <span className="brand-title">DealBridge</span>
                <span className="brand-sub">Industrial B2B Exchange</span>
              </div>
            </div>
            <p style={{ color: 'var(--ink-secondary)', fontSize: '0.9rem', maxWidth: 360 }}>
              A centralized B2B trade floor where manufacturers, wholesalers, and enterprise buyers exchange RFQs, negotiate bulk pricing with AI-guided benchmarks, and generate GST trade contracts.
            </p>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--accent-primary)' }}>Marketplace</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              <li><Link to="/products">50+ Bulk Commodities</Link></li>
              <li><Link to="/quotations">Quotation Comparison</Link></li>
              <li><Link to="/negotiations">Negotiation Studio</Link></li>
              <li><Link to="/orders">Order & GST Invoice</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--accent-primary)' }}>Portals</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8, fontSize: '0.88rem', color: 'var(--ink-secondary)' }}>
              <li><Link to="/register">Register Business</Link></li>
              <li><Link to="/login">Sign In</Link></li>
              <li><Link to="/buyer/dashboard">Buyer Desk</Link></li>
              <li><Link to="/seller/dashboard">Seller Desk</Link></li>
              <li><Link to="/admin">Admin Command Center</Link></li>
            </ul>
          </div>

          <div>
            <h3 style={{ fontSize: '1.1rem', marginBottom: 12, color: 'var(--accent-primary)' }}>Industrial Hubs</h3>
            <p style={{ fontSize: '0.86rem', color: 'var(--ink-secondary)' }}>
              Bhavnagar Steel Cluster · Ahmedabad GIDC · Surat Textile & Infra · Vadodara Polymers · Rajkot Engineering · Jamnagar Brass
            </p>
          </div>
        </div>

        <div
          style={{
            borderTop: '1px solid var(--border-subtle)',
            paddingTop: 20,
            display: 'flex',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.82rem',
            color: 'var(--ink-muted)',
          }}
        >
          <span>© 2026 DealBridge B2B Negotiation Marketplace · MCA Final-Year Project (MERN Stack)</span>
          <span>MongoDB · Express.js · React.js · Node.js</span>
        </div>
      </div>
    </footer>
  );
}
