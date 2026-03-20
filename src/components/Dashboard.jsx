import React, { useState } from 'react';
import '../styles/Dashboard.css';

// ── ICONS (inline SVG for zero dependencies) ─────────────
const Icon = ({ d, size = 18, stroke = 'currentColor' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none"
    stroke={stroke} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d={d} />
  </svg>
);

// ── INITIAL MOCK DATA ─────────────────────────────────────
const INITIAL_CONTAINERS = [
  { id: 1, containerId: 'MSKU-47583-92', category: 'Electronics', weight: '18.5 MT', origin: 'Shenzhen, China', status: 'Certified', date: '2026-03-04' },
  { id: 2, containerId: 'TGHU-12345-67', category: 'General Cargo', weight: '24.0 MT', origin: 'Rotterdam, Netherlands', status: 'Pending', date: '2026-03-05' },
  { id: 3, containerId: 'CMAU-88901-23', category: 'Perishables (Cold Chain)', weight: '9.2 MT', origin: 'Busan, South Korea', status: 'Under Review', date: '2026-03-05' },
  { id: 4, containerId: 'HLXU-55678-90', category: 'Hazardous Materials', weight: '32.1 MT', origin: 'Jebel Ali, UAE', status: 'Certified', date: '2026-03-03' },
];

const VESSELS = [
  { name: 'MSC GÜLSÜN', carrier: 'MSC', imo: 'IMO 9839430', berth: 'Berth 04', eta: '05 Mar', containers: 438, status: 'Certified', emoji: '🚢' },
  { name: 'OOCL HONG KONG', carrier: 'OOCL', imo: 'IMO 9776171', berth: 'Berth 01', eta: '05 Mar', containers: 214, status: 'Pending', emoji: '🛳️' },
  { name: 'MAERSK MC-KINNEY', carrier: 'Maersk', imo: 'IMO 9619907', berth: 'Berth 09', eta: '04 Mar', containers: 321, status: 'Certified', emoji: '⚓' },
  { name: 'CMA CGM MARCO POLO', carrier: 'CMA CGM', imo: 'IMO 9454450', berth: 'Berth 02', eta: '06 Mar', containers: 159, status: 'Pending', emoji: '🚢' },
  { name: 'EVERGREEN ASPIRE', carrier: 'Evergreen', imo: 'IMO 9783555', berth: 'Berth 07', eta: '06 Mar', containers: 288, status: 'Certified', emoji: '🛳️' },
  { name: 'HAPAG LLOYD BERLIN', carrier: 'Hapag-Lloyd', imo: 'IMO 9592869', berth: 'Berth 11', eta: '07 Mar', containers: 402, status: 'Pending', emoji: '⚓' },
];

const CERTS = [
  { id: 'CERT-EP-2026-882', containerId: 'MSKU-47583-92', category: 'Electronics', origin: 'Shenzhen, China', issued: '04 Mar 2026', issued_by: 'Officer Priya R.' },
  { id: 'CERT-EP-2026-879', containerId: 'HLXU-55678-90', category: 'Hazardous Materials', origin: 'Jebel Ali, UAE', issued: '03 Mar 2026', issued_by: 'Officer Kumar S.' },
  { id: 'CERT-EP-2026-851', containerId: 'CON-TR-9022', category: 'General Cargo', origin: 'Singapore', issued: '01 Mar 2026', issued_by: 'Officer Nair A.' },
];

const statusClass = (s) => {
  if (s === 'Certified') return 'badge-certified';
  if (s === 'Pending') return 'badge-pending';
  if (s === 'Under Review') return 'badge-review';
  return 'badge-rejected';
};

// ── MAIN COMPONENT ────────────────────────────────────────
const Dashboard = () => {
  const [activeTab, setActiveTab] = useState('Overview');
  const [formData, setFormData] = useState({ containerId: '', category: 'General Cargo', weight: '', origin: '', description: '' });
  const [isSyncing, setIsSyncing] = useState(false);
  const [containers, setContainers] = useState(INITIAL_CONTAINERS);
  const [stats, setStats] = useState({ pending: 2, certified: 48, vessels: 6, avgHours: 1.4 });
  const [toast, setToast] = useState(null);
  const [filterStatus, setFilterStatus] = useState('All');

  const showToast = (msg, icon = '✅') => {
    setToast({ msg, icon });
    setTimeout(() => setToast(null), 3500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.containerId || !formData.weight || !formData.origin) return;
    setIsSyncing(true);
    setTimeout(() => {
      const newEntry = {
        id: Date.now(),
        ...formData,
        weight: formData.weight + ' MT',
        status: 'Pending',
        date: new Date().toISOString().split('T')[0],
      };
      setContainers(prev => [newEntry, ...prev]);
      setStats(prev => ({ ...prev, pending: prev.pending + 1 }));
      setFormData({ containerId: '', category: 'General Cargo', weight: '', origin: '', description: '' });
      setIsSyncing(false);
      showToast(`Container ${newEntry.containerId} submitted for certification`);
    }, 1400);
  };

  const filtered = filterStatus === 'All' ? containers : containers.filter(c => c.status === filterStatus);

  // ── PAGES ────────────────────────────────────────────────

  const Overview = () => (
    <>
      {/* KPIs */}
      <div className="ep-kpi-grid">
        <div className="ep-kpi-card kpi-yellow">
          <div className="ep-kpi-icon">⏳</div>
          <div className="ep-kpi-label">Pending Approval</div>
          <div className="ep-kpi-value">{stats.pending}</div>
          <div className="ep-kpi-sub">Awaiting officer verification</div>
        </div>
        <div className="ep-kpi-card kpi-green">
          <div className="ep-kpi-icon">✅</div>
          <div className="ep-kpi-label">Certified Today</div>
          <div className="ep-kpi-value">{stats.certified}</div>
          <div className="ep-kpi-sub">Containers cleared for port exit</div>
        </div>
        <div className="ep-kpi-card kpi-blue">
          <div className="ep-kpi-icon">🚢</div>
          <div className="ep-kpi-label">Active Vessels</div>
          <div className="ep-kpi-value">{stats.vessels}</div>
          <div className="ep-kpi-sub">Across all berths</div>
        </div>
        <div className="ep-kpi-card kpi-purple">
          <div className="ep-kpi-icon">⚡</div>
          <div className="ep-kpi-label">Avg. Clearance</div>
          <div className="ep-kpi-value">{stats.avgHours}h</div>
          <div className="ep-kpi-sub">Elastic cloud processing time</div>
        </div>
      </div>

      {/* Main two-col grid */}
      <div className="ep-content-grid">
        {/* LEFT: Registration form */}
        <div className="ep-card">
          <div className="ep-card-head">
            <div>
              <h3>📦 Container Registration Gate</h3>
              <p>Submit a new container for port certification clearance</p>
            </div>
          </div>
          <div className="ep-card-body">
            <form className="ep-form-grid" onSubmit={handleSubmit}>
              <div className="ep-field">
                <label>Container Serial Number *</label>
                <input
                  type="text"
                  placeholder="e.g. MSKU-47583-92"
                  required
                  value={formData.containerId}
                  onChange={e => setFormData(p => ({ ...p, containerId: e.target.value }))}
                />
              </div>
              <div className="ep-field">
                <label>Cargo Classification *</label>
                <select value={formData.category} onChange={e => setFormData(p => ({ ...p, category: e.target.value }))}>
                  <option>General Cargo</option>
                  <option>Hazardous Materials</option>
                  <option>Perishables (Cold Chain)</option>
                  <option>Fragile Electronics</option>
                  <option>Heavy Machinery</option>
                  <option>Automotive Parts</option>
                </select>
              </div>
              <div className="ep-field">
                <label>Gross Weight (Metric Tons) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  placeholder="0.00"
                  required
                  value={formData.weight}
                  onChange={e => setFormData(p => ({ ...p, weight: e.target.value }))}
                />
              </div>
              <div className="ep-field">
                <label>Port of Provenance *</label>
                <input
                  type="text"
                  placeholder="e.g. Busan, South Korea"
                  required
                  value={formData.origin}
                  onChange={e => setFormData(p => ({ ...p, origin: e.target.value }))}
                />
              </div>
              <div className="ep-field full">
                <label>Manifest / Shipping Document</label>
                <div className="ep-upload-zone">
                  <div className="ep-upload-icon">📄</div>
                  <div className="ep-upload-text">
                    <strong>Click to upload</strong> or drag and drop<br />
                    <span style={{ fontSize: '0.75rem' }}>PDF, JPG, PNG up to 25MB</span>
                  </div>
                </div>
              </div>
              <div className="ep-field full">
                <button type="submit" className="ep-btn" disabled={isSyncing}>
                  {isSyncing ? (
                    <>⏳ Syncing to ElasticPort Cloud...</>
                  ) : (
                    <>🚀 Submit for Port Certification</>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* RIGHT: Activity timeline */}
        <div className="ep-card">
          <div className="ep-card-head">
            <div><h3>🕐 Live Activity Feed</h3><p>Real-time container status updates</p></div>
          </div>
          <div className="ep-card-body">
            <div className="ep-timeline">
              {containers.slice(0, 6).map(c => (
                <div className="ep-tl-item" key={c.id}>
                  <div className={`ep-tl-dot ${c.status === 'Certified' ? 'certified' : c.status === 'Pending' ? 'pending' : 'certified'}`}>
                    {c.status === 'Certified' ? '✓' : c.status === 'Pending' ? '●' : '?'}
                  </div>
                  <div className="ep-tl-text">
                    <div className="ep-tl-id">{c.containerId}</div>
                    <div className="ep-tl-meta">{c.category} · {c.origin} · <span className={`ep-badge ${statusClass(c.status)}`}>{c.status}</span></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Full-width container table */}
      <div className="ep-card" style={{ marginTop: '24px' }}>
        <div className="ep-card-head">
          <div>
            <h3>📋 Container Registry</h3>
            <p>All submitted shipments and their certification status</p>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            {['All', 'Pending', 'Certified', 'Under Review'].map(s => (
              <button key={s} onClick={() => setFilterStatus(s)} style={{
                padding: '6px 14px', borderRadius: '8px', cursor: 'pointer',
                background: filterStatus === s ? 'var(--primary)' : 'var(--bg)',
                color: filterStatus === s ? 'white' : 'var(--text-m)',
                border: '1px solid var(--border)', fontWeight: '600', fontSize: '0.78rem',
                fontFamily: 'Inter, sans-serif'
              }}>{s}</button>
            ))}
          </div>
        </div>
        <div className="ep-table-wrap">
          <table className="ep-table">
            <thead><tr>
              <th>Container ID</th><th>Classification</th><th>Weight</th>
              <th>Port of Origin</th><th>Status</th><th>Date</th>
            </tr></thead>
            <tbody>
              {filtered.map(c => (
                <tr key={c.id}>
                  <td className="ep-td-id">{c.containerId}</td>
                  <td>{c.category}</td>
                  <td>{c.weight}</td>
                  <td>{c.origin}</td>
                  <td><span className={`ep-badge ${statusClass(c.status)}`}>{c.status}</span></td>
                  <td style={{ color: 'var(--text-m)', fontSize: '0.82rem' }}>{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );

  const Vessels = () => (
    <>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '24px' }}>
        <div>
          <div style={{ fontSize: '0.85rem', color: 'var(--text-m)' }}>
            {VESSELS.length} vessels currently at berth · {VESSELS.filter(v => v.status === 'Certified').length} certified
          </div>
        </div>
        <span className="ep-badge badge-certified">Live Tracking Active</span>
      </div>
      <div className="ep-vessel-grid">
        {VESSELS.map((v, i) => (
          <div className="ep-vessel-card" key={i}>
            <div className="ep-vessel-emoji">{v.emoji}</div>
            <div className="ep-vessel-name">{v.name}</div>
            <div className="ep-vessel-carrier">{v.carrier} · {v.imo}</div>
            <div style={{ marginTop: '12px' }}>
              <span className={`ep-badge ${statusClass(v.status)}`}>{v.status}</span>
            </div>
            <div className="ep-vessel-row">
              <div className="ep-vessel-stat"><div className="label">Berth</div><div className="val">{v.berth}</div></div>
              <div className="ep-vessel-stat"><div className="label">ETA</div><div className="val">{v.eta}</div></div>
              <div className="ep-vessel-stat"><div className="label">Containers</div><div className="val">{v.containers}</div></div>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const Certificates = () => (
    <>
      <div style={{ marginBottom: '24px', fontSize: '0.85rem', color: 'var(--text-m)' }}>
        {CERTS.length} verified clearance certificates issued to you
      </div>
      <div className="ep-cert-grid">
        {CERTS.map((cert, i) => (
          <div className="ep-cert-card" key={i}>
            <div className="ep-cert-header">
              <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🏅</div>
              <div className="ep-cert-id">{cert.id}</div>
              <div className="ep-cert-date">Issued: {cert.issued}</div>
            </div>
            <div className="ep-cert-body">
              <div className="ep-cert-field">
                <div className="fi-label">Container</div>
                <div className="fi-val">{cert.containerId}</div>
              </div>
              <div className="ep-cert-field">
                <div className="fi-label">Category</div>
                <div className="fi-val">{cert.category}</div>
              </div>
              <div className="ep-cert-field">
                <div className="fi-label">Port of Origin</div>
                <div className="fi-val">{cert.origin}</div>
              </div>
              <div className="ep-cert-field">
                <div className="fi-label">Certified By</div>
                <div className="fi-val">{cert.issued_by}</div>
              </div>
              <button className="ep-cert-dl-btn" onClick={() => showToast(`Downloading ${cert.id}...`, '📥')}>
                📥 Download Certificate PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </>
  );

  const NAV = [
    { label: 'Overview', icon: '📊', tab: 'Overview' },
    { label: 'My Vessels', icon: '🚢', tab: 'Vessels' },
    { label: 'Certificates', icon: '🏅', tab: 'Certificates' },
  ];

  return (
    <div className="ep-layout">
      {/* ── SIDEBAR ─────────────────────────────── */}
      <aside className="ep-sidebar">
        <div className="ep-sidebar-logo">
          <div className="logo-icon">⚓</div>
          <span>ELASTICPORT</span>
        </div>

        <div className="ep-sidebar-section">
          <div className="ep-sidebar-label">Navigation</div>
          {NAV.map(n => (
            <div key={n.tab} className={`ep-nav-item ${activeTab === n.tab ? 'active' : ''}`}
              onClick={() => setActiveTab(n.tab)}>
              <span className="nav-icon">{n.icon}</span>
              <span>{n.label}</span>
            </div>
          ))}
        </div>

        <div className="ep-sidebar-section" style={{ marginTop: '8px' }}>
          <div className="ep-sidebar-label">System</div>
          <div className="ep-nav-item" style={{ cursor: 'default' }}>
            <span className="nav-icon">🌐</span>
            <span>AWS Cloud</span>
            <span style={{ marginLeft: 'auto', fontSize: '0.65rem', background: '#D1FAE5', color: '#065F46', padding: '2px 6px', borderRadius: '9999px', fontWeight: '700' }}>LIVE</span>
          </div>
          <div className="ep-nav-item" style={{ cursor: 'default' }}>
            <span className="nav-icon">⚡</span>
            <span>Auto-Scaling</span>
            <span style={{ marginLeft: 'auto', fontSize: '0.65rem', background: '#D1FAE5', color: '#065F46', padding: '2px 6px', borderRadius: '9999px', fontWeight: '700' }}>ON</span>
          </div>
        </div>

        <div className="ep-sidebar-footer">
          <div className="ep-agent-card">
            <div className="ep-agent-avatar">SА</div>
            <div className="ep-agent-info">
              <div className="name">Shipping Agent</div>
              <div className="role">ElasticPort Portal A</div>
            </div>
          </div>
        </div>
      </aside>

      {/* ── MAIN ────────────────────────────────── */}
      <div className="ep-main">
        <nav className="ep-topnav">
          <div className="ep-breadcrumb">
            ElasticPort &rsaquo; Agent Portal &rsaquo; <strong>{activeTab}</strong>
          </div>
          <div className="ep-topnav-right">
            <div className="ep-status-pill">
              <div className="ep-status-dot"></div>
              All Systems Operational
            </div>
            <button className="ep-notif-btn" title="Notifications">🔔</button>
          </div>
        </nav>

        <div className="ep-page-body">
          <div className="ep-page-title">
            {activeTab === 'Overview' && '🗂 Agent Command Center'}
            {activeTab === 'Vessels' && '🚢 Active Vessel Tracker'}
            {activeTab === 'Certificates' && '🏅 Clearance Certificate Vault'}
          </div>
          <div className="ep-page-subtitle">
            {activeTab === 'Overview' && 'Register containers, track status, and monitor your real-time port throughput.'}
            {activeTab === 'Vessels' && 'Monitor all vessels at berth and their container certification progress.'}
            {activeTab === 'Certificates' && 'Download your verified container clearance documents issued by Port Officers.'}
          </div>

          {activeTab === 'Overview' && <Overview />}
          {activeTab === 'Vessels' && <Vessels />}
          {activeTab === 'Certificates' && <Certificates />}
        </div>
      </div>

      {/* ── TOAST ───────────────────────────────── */}
      {toast && (
        <div className="ep-toast">
          <span className="ep-toast-icon">{toast.icon}</span>
          {toast.msg}
        </div>
      )}
    </div>
  );
};

export default Dashboard;
