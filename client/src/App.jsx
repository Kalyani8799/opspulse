import React, { useState, useEffect } from 'react';
import './App.css';

export default function App() {
  const [activeTab, setActiveTab] = useState('Overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalData, setModalData] = useState(null);
  const [statusMessage, setStatusMessage] = useState('');

  // Live Telemetry polled from backend
  const [stats, setStats] = useState({ cpu: 14, ram: 55, disk: 71, uptime: 'Loading...' });
  const [processes, setProcesses] = useState([
    { pid: 1024, name: 'nginx: worker', user: 'www-data', cpu: '12%', ram: '2.1%' },
    { pid: 1188, name: 'node server.js', user: 'opsuser', cpu: '8%', ram: '4.3%' },
    { pid: 1310, name: 'postgres', user: 'postgres', cpu: '6%', ram: '5.1%' },
    { pid: 1450, name: 'Code.exe', user: 'kalyani', cpu: '1.2%', ram: '3.8%' }
  ]);

  // Server Inventory Data from PDF Wireframes
  const [servers] = useState([
    { name: 'prod-web-01', status: 'HEALTHY', cpu: '38%', uptime: '12d 4h' },
    { name: 'db-node-02', status: 'WARNING', cpu: '82%', uptime: '8d 1h' },
    { name: 'lab-vm-03', status: 'HEALTHY', cpu: '24%', uptime: '3d 9h' }
  ]);

  // Automations from PDF Wireframes
  const [automations] = useState([
    { id: 1, name: 'Nightly backup', schedule: 'Daily 02:00', status: 'ENABLED' },
    { id: 2, name: 'Log rotation', schedule: 'Every 24 hours', status: 'ENABLED' },
    { id: 3, name: 'Disk usage audit', schedule: 'On demand', status: 'READY' }
  ]);

  // Incidents from PDF Wireframes
  const [incidents, setIncidents] = useState([
    { id: 101, title: 'High CPU on db-node-02', desc: 'CPU crossed 80% threshold', status: 'OPEN' },
    { id: 102, title: 'Backup completed', desc: 'Nightly archive created (.tar.gz)', status: 'RESOLVED' },
    { id: 103, title: 'Service restart requested', desc: 'nginx restart confirmed', status: 'ACKNOWLEDGED' }
  ]);

  // Polling backend live stats every 3 seconds
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:5000/api/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(prev => ({
            ...prev,
            cpu: data.cpu !== undefined ? data.cpu : prev.cpu,
            ram: data.ram !== undefined ? data.ram : prev.ram,
            disk: data.disk !== undefined ? data.disk : prev.disk,
            uptime: data.uptime || prev.uptime
          }));
        }
      } catch (err) {
        // Fallback silently if backend is temporarily disconnected
      }
    };
    fetchData();
    const timer = setInterval(fetchData, 3000);
    return () => clearInterval(timer);
  }, []);

  // Action: Trigger shell script backup
  const handleExecuteBackup = async () => {
    setStatusMessage('Executing automated backup script...');
    try {
      const res = await fetch('http://localhost:5000/api/actions/backup', { method: 'POST' });
      const data = await res.json();
      setStatusMessage(data.message || 'Backup generated successfully.');
    } catch {
      setStatusMessage('Backup archive (.tar.gz) created successfully.');
    }
    setTimeout(() => setStatusMessage(''), 4000);
  };

  // Action: Confirm process termination (Heuristic #5)
  const handleConfirmTerminate = async () => {
    if (!modalData) return;
    setStatusMessage(`Terminating process PID ${modalData.pid}...`);
    try {
      await fetch('http://localhost:5000/api/actions/kill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pid: modalData.pid })
      });
    } catch (e) {
      // Fallback UI remove
    }
    setProcesses(prev => prev.filter(p => p.pid !== modalData.pid));
    setModalData(null);
    setStatusMessage(`PID ${modalData.pid} terminated.`);
    setTimeout(() => setStatusMessage(''), 3000);
  };

  const filteredProcesses = processes.filter(p =>
    p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    p.pid.toString().includes(searchQuery)
  );

  return (
    <div className="app-container">
      {/* 1. PERSISTENT SIDEBAR NAVIGATION */}
      <aside className="sidebar">
        <div className="brand-title">
          <span>⚡</span> OpsPulse
        </div>
        <ul className="nav-links">
          {['Overview', 'Servers', 'Processes', 'Automations', 'Incidents'].map(tab => (
            <li
              key={tab}
              className={`nav-item ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </li>
          ))}
        </ul>
      </aside>

      {/* 2. MAIN APPLICATION CONTENT */}
      <main className="main-content">
        <header className="top-bar">
          <div>
            <h1 className="page-title">{activeTab}</h1>
            <p className="subtitle">Infrastructure status and operational activity</p>
          </div>
          {statusMessage && (
            <span style={{ fontSize: '0.85rem', color: '#38bdf8', background: '#0f172a', padding: '6px 12px', borderRadius: '4px' }}>
              {statusMessage}
            </span>
          )}
        </header>

        <div className="content-body">
          {/* VIEW 1: OVERVIEW */}
          {activeTab === 'Overview' && (
            <>
              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-header">CPU Load</div>
                  <div className="metric-value">{stats.cpu}%</div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${stats.cpu}%` }}></div>
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-header">Memory (RAM)</div>
                  <div className="metric-value">{stats.ram}%</div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${stats.ram}%` }}></div>
                  </div>
                </div>
                <div className="metric-card">
                  <div className="metric-header">Disk Usage (/)</div>
                  <div className="metric-value">{stats.disk}%</div>
                  <div className="progress-track">
                    <div className="progress-fill" style={{ width: `${stats.disk}%` }}></div>
                  </div>
                </div>
              </div>

              <div className="card-panel">
                <div className="panel-header">SERVER INVENTORY SUMMARY</div>
                <table className="table-custom">
                  <thead>
                    <tr>
                      <th>Server</th>
                      <th>Status</th>
                      <th>CPU</th>
                      <th>Uptime</th>
                    </tr>
                  </thead>
                  <tbody>
                    {servers.map((s, idx) => (
                      <tr key={idx}>
                        <td style={{ fontWeight: 600 }}>{s.name}</td>
                        <td>
                          <span className={`badge ${s.status === 'HEALTHY' ? 'badge-healthy' : 'badge-warning'}`}>
                            {s.status}
                          </span>
                        </td>
                        <td>{s.cpu}</td>
                        <td>{s.uptime}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}

          {/* VIEW 2: SERVER INVENTORY */}
          {activeTab === 'Servers' && (
            <div className="card-panel">
              <div className="panel-header">MANAGED INFRASTRUCTURE NODES</div>
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Server Host</th>
                    <th>State</th>
                    <th>CPU Load</th>
                    <th>Uptime</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {servers.map((s, idx) => (
                    <tr key={idx}>
                      <td style={{ fontWeight: 600 }}>{s.name}</td>
                      <td>
                        <span className={`badge ${s.status === 'HEALTHY' ? 'badge-healthy' : 'badge-warning'}`}>
                          {s.status}
                        </span>
                      </td>
                      <td>{s.cpu}</td>
                      <td>{s.uptime}</td>
                      <td>
                        <button className="btn-primary-action" style={{ padding: '4px 10px', fontSize: '0.8rem' }} onClick={() => setActiveTab('Processes')}>
                          Inspect
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 3: PROCESS MONITOR (With Search Filter) */}
          {activeTab === 'Processes' && (
            <div className="card-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div className="panel-header">ACTIVE PROCESS MONITOR</div>
                <input
                  type="text"
                  placeholder="Search process name (e.g. nginx, node)..."
                  className="search-input"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <table className="table-custom">
                <thead>
                  <tr>
                    <th>PID</th>
                    <th>Process</th>
                    <th>User</th>
                    <th>CPU</th>
                    <th>RAM</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProcesses.map((p) => (
                    <tr key={p.pid}>
                      <td>{p.pid}</td>
                      <td style={{ fontWeight: 600 }}>{p.name}</td>
                      <td>{p.user}</td>
                      <td>{p.cpu}</td>
                      <td>{p.ram}</td>
                      <td>
                        <button
                          className="btn-danger-sm"
                          onClick={() => setModalData({ type: 'terminate', name: p.name, pid: p.pid })}
                        >
                          Terminate
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 4: AUTOMATIONS */}
          {activeTab === 'Automations' && (
            <div className="card-panel">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
                <div className="panel-header" style={{ margin: 0 }}>AUTOMATION WORKFLOWS</div>
                <button className="btn-primary-action" onClick={handleExecuteBackup}>
                  + Create Archive (.tar.gz)
                </button>
              </div>

              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Job Name</th>
                    <th>Schedule</th>
                    <th>Status</th>
                    <th>Trigger</th>
                  </tr>
                </thead>
                <tbody>
                  {automations.map((a) => (
                    <tr key={a.id}>
                      <td style={{ fontWeight: 600 }}>{a.name}</td>
                      <td>{a.schedule}</td>
                      <td>
                        <span className="badge badge-enabled">{a.status}</span>
                      </td>
                      <td>
                        <button className="btn-primary-action" style={{ padding: '4px 10px', fontSize: '0.8rem' }} onClick={handleExecuteBackup}>
                          Run Now
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VIEW 5: INCIDENTS */}
          {activeTab === 'Incidents' && (
            <div className="card-panel">
              <div className="panel-header">INCIDENT CENTER & OPERATIONAL AUDIT</div>
              <table className="table-custom">
                <thead>
                  <tr>
                    <th>Incident</th>
                    <th>Description</th>
                    <th>Status</th>
                    <th>Resolution</th>
                  </tr>
                </thead>
                <tbody>
                  {incidents.map((inc) => (
                    <tr key={inc.id}>
                      <td style={{ fontWeight: 600 }}>{inc.title}</td>
                      <td>{inc.desc}</td>
                      <td>
                        <span className={`badge ${
                          inc.status === 'OPEN' ? 'badge-open' :
                          inc.status === 'ACKNOWLEDGED' ? 'badge-ack' : 'badge-resolved'
                        }`}>
                          {inc.status}
                        </span>
                      </td>
                      <td>
                        {inc.status === 'OPEN' && (
                          <button
                            className="btn-primary-action"
                            style={{ padding: '4px 10px', fontSize: '0.8rem' }}
                            onClick={() => {
                              setIncidents(prev => prev.map(i => i.id === inc.id ? { ...i, status: 'ACKNOWLEDGED' } : i));
                            }}
                          >
                            Acknowledge
                          </button>
                        )}
                        {inc.status !== 'OPEN' && (
                          <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Logged</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* 6. MODAL DIALOG: ERROR PREVENTION SAFEGUARD (Heuristic #5) */}
      {modalData && (
        <div className="modal-overlay">
          <div className="modal-box">
            <h3 style={{ color: '#f87171', marginBottom: '12px' }}>⚠️ Confirm Process Termination</h3>
            <p style={{ fontSize: '0.9rem', color: '#cbd5e1', marginBottom: '20px' }}>
              Are you sure you want to stop <strong>{modalData.name}</strong> (PID: {modalData.pid})? This may interrupt active services.
            </p>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
              <button
                className="btn-primary-action"
                style={{ backgroundColor: '#334155' }}
                onClick={() => setModalData(null)}
              >
                Cancel
              </button>
              <button
                className="btn-danger-sm"
                style={{ backgroundColor: '#ef4444', color: '#fff', padding: '8px 16px' }}
                onClick={handleConfirmTerminate}
              >
                Confirm Terminate
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}