import { useState, useEffect } from 'react'
import reactLogo from './assets/react.svg'
import viteLogo from './assets/vite.svg'
import heroImg from './assets/hero.png'
import './App.css'

function App() {
  const [metrics, setMetrics] = useState({
    totalRequests: 0,
    statusCodes: {},
    recentLogs: []
  })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null);

  //Function to pull raw data frames from our spring boot aggregating query
  const fetchMetrics = async () => {
    try {
      const response = await fetch("http://localhost:8080/api/metrics/dashboard");
      if(!response.ok) {
        throw new Error('Http error! Status: ${response.status}')
      }
      const data = await response.json();
      setMetrics({
        totalRequests: data.totalRequests ?? data.totalRequest ?? 0,
        statusCodes: data.statusCodes || {},
        recentLogs: data.recentLogs || []
      });
      setError(null);
    } catch(err) {
      console.error("Dashboard metric ingestion failed: ", err);
      setError("Unable to connect to live telemetry stream.");
    } finally {
      setLoading(false);
    }
  };

  //Poll the backend every 2 seconds to keep the dashboard live and reactive
  useEffect(() => {
   fetchMetrics();
   const interval = setInterval(fetchMetrics, 2000);
   return () => clearInterval(interval);
  }, [])

  return (
    <div style={{ backgroundColor: '#f4f6f8', minHeight: '100vh', fontFamily: 'sans-serif', padding: '24px' }}>
      {/* Header Banner */}
      <header style={{ background: 'linear-gradient(135deg, #1a202c 0%, #2d3748 100%)', padding: '24px', borderRadius: '8px', color: '#fff', marginBottom: '24px' }}>
        <h1 style={{ margin: 0, fontSize: '24px', letterSpacing: '-0.5px' }}>Scalewatch Operations Panel</h1>
        <p style={{ margin: '4px 0 0 0', color: '#cbd5e0', fontSize: '14px' }}>Live Hybrid-Storage Infrastructure Telemetry</p>
      </header>

      {error && (
        <div style={{ backgroundColor: '#fff5f5', borderLeft: '4px solid #e53e3e', color: '#c53030', padding: '12px', borderRadius: '4px', marginBottom: '24px', fontSize: '14px' }}>
          ⚠️ {error}
        </div>
      )}

      {/* KPI Highlight Grid */}
      <div style={{ display: 'flex', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
        {/* Card 1: Redis Total Volumetrics */}
        <div style={{ flex: '1', minWidth: '220px', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '12px', color: '#718096', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.5px' }}>Total Ingested Requests (Redis)</div>
          <div style={{ fontSize: '32px', fontWeight: 'bold', color: '#2b6cb0', marginTop: '8px' }}>
            {loading ? '...' : metrics.totalRequests}
          </div>
        </div>

        {/* Card 2: Status Breakdown */}
        <div style={{ flex: '1', minWidth: '220px', backgroundColor: '#fff', padding: '20px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
          <div style={{ fontSize: '12px', color: '#718096', textTransform: 'uppercase', fontWeight: 'bold', letterSpacing: '0.5px' }}>HTTP Status Distribution</div>
          <div style={{ display: 'flex', gap: '12px', marginTop: '12px', flexWrap: 'wrap' }}>
            {Object.keys(metrics.statusCodes).length === 0 ? (
              <span style={{ fontSize: '14px', color: '#a0aec0' }}>No traffic tracked</span>
            ) : (
              Object.entries(metrics.statusCodes).map(([code, count]) => (
                <div key={code} style={{ backgroundColor: '#edf2f7', padding: '4px 10px', borderRadius: '4px', fontSize: '14px', fontWeight: 'bold', color: '#2d3748' }}>
                  Status {code}: <span style={{ color: '#2b6cb0' }}>{count}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Table: Postgres Persistent Ledger Stream */}
      <div style={{ backgroundColor: '#fff', padding: '24px', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)', border: '1px solid #e2e8f0' }}>
        <h3 style={{ margin: '0 0 16px 0', fontSize: '16px', color: '#1a202c', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Historical Log Stream (PostgreSQL)</h3>
        
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
            <thead>
              <tr style={{ backgroundColor: '#2d3748', color: '#fff' }}>
                <th style={{ padding: '12px' }}>Transaction ID</th>
                <th style={{ padding: '12px' }}>Method</th>
                <th style={{ padding: '12px' }}>Endpoint</th>
                <th style={{ padding: '12px' }}>Latency</th>
                <th style={{ padding: '12px' }}>Status</th>
                <th style={{ padding: '12px' }}>Timestamp (UTC)</th>
              </tr>
            </thead>
            <tbody>
              {metrics.recentLogs.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ padding: '16px', textAlign: 'center', color: '#a0aec0' }}>No historical entries found in persistent table.</td>
                </tr>
              ) : (
                // Reverse to display newest logs right at the top of the viewport
                [...metrics.recentLogs].reverse().map((log) => (
                  <tr key={log.id || log.ID} style={{ borderBottom: '1px solid #e2e8f0' }}>
                    <td style={{ padding: '12px', fontFamily: 'monospace', fontSize: '12px', color: '#718096' }}>{log.id || log.ID}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: '#2b6cb0' }}>{log.httpMethod}</td>
                    <td style={{ padding: '12px', color: '#4a5568' }}>{log.endpoint}</td>
                    <td style={{ padding: '12px', fontWeight: 'bold', color: log.responseTimeMs > 100 ? '#e53e3e' : '#38a169' }}>
                      {log.responseTimeMs} ms
                    </td>
                    <td style={{ padding: '12px' }}>
                      <span style={{ backgroundColor: log.statusCode === 200 ? '#f0fff4' : '#fff5f5', color: log.statusCode === 200 ? '#38a169' : '#e53e3e', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold', fontSize: '12px' }}>
                        {log.statusCode}
                      </span>
                    </td>
                    <td style={{ padding: '12px', color: '#718096', fontSize: '13px' }}>{log.timestamp}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

}

export default App
