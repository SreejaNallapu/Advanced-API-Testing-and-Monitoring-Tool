import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { db } from './firebaseConfig';
import { collection, addDoc, query, orderBy, onSnapshot, deleteDoc, doc } from "firebase/firestore";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { Trash2, Activity, Globe, Clock, CheckCircle, AlertTriangle, Copy, TrendingUp, Zap } from 'lucide-react';

function App() {
  const [url, setUrl] = useState('');
  const [method, setMethod] = useState('GET');
  const [requestBody, setRequestBody] = useState('');
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState([]);
  const [copiedId, setCopiedId] = useState(null);
  const [threshold, setThreshold] = useState(500);
  const [responseData, setResponseData] = useState(null);
  const [overlay, setOverlay] = useState(false);

  useEffect(() => {
    const q = query(collection(db, "api_tests"), orderBy("timestamp", "desc"));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      setHistory(snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timeLabel: new Date(doc.data().timestamp?.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      })));
    });
    return () => unsubscribe();
  }, []);

  const runTest = async () => {
    if (!url) return;
    setLoading(true);
    const startTime = performance.now();

    try {
      let response;
      if (method === 'GET') {
        response = await axios.get(url);
      } else {
        response = await axios.post(url, JSON.parse(requestBody));
      }
      const finalLatency = parseFloat((performance.now() - startTime).toFixed(2));
      setResponseData(response.data);
      await addDoc(collection(db, "api_tests"), {
        url,
        status: response.status,
        latency: finalLatency,
        timestamp: new Date()
      });
    } catch (error) {
      setResponseData(error.response ? error.response.data : { error: "Request failed" });
      await addDoc(collection(db, "api_tests"), {
        url,
        status: error.response ? error.response.status : "ERR",
        latency: parseFloat((performance.now() - startTime).toFixed(2)),
        timestamp: new Date()
      });
    } finally {
      setLoading(false);
    }
  };

  const getLatencyColor = (latency) => {
    if (latency < threshold) return '#3b82f6';
    if (latency < threshold * 2) return '#f59e0b';
    return '#ef4444';
  };

  const copyToClipboard = (item) => {
    setCopiedId(item.id);
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: '#0f1419', color: '#e5e7eb', fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif', padding: '16px' }}>
      <div style={{ maxWidth: '1600px', margin: '0 auto', width: '100%' }}>

        {/* Input Section */}
        <div style={{ background: '#1a202c', padding: '24px', borderRadius: '12px', marginBottom: '24px', border: '1px solid #2d3748', boxShadow: '0 1px 3px rgba(0,0,0,0.1)' }}>
          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'stretch', marginBottom: '16px' }}>
            <input
              type="text"
              placeholder="Enter API endpoint to monitor..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              style={{ flex: 1, minWidth: '250px', padding: '12px 16px', borderRadius: '8px', border: '1px solid #2d3748', fontSize: '14px', background: '#0f1419', color: '#e5e7eb', outline: 'none' }}
            />
            <select
              value={method}
              onChange={(e) => setMethod(e.target.value)}
              style={{ padding: '12px 16px', borderRadius: '8px', border: '1px solid #2d3748', background: '#0f1419', color: '#e5e7eb', fontSize: '14px' }}
            >
              <option value="GET">GET</option>
              <option value="POST">POST</option>
            </select>
            <button
              onClick={runTest}
              disabled={loading}
              style={{ padding: '12px 28px', background: '#3b82f6', color: 'white', border: 'none', borderRadius: '8px', fontWeight: '600', cursor: loading ? 'not-allowed' : 'pointer', fontSize: '14px', opacity: loading ? 0.7 : 1 }}
            >
              {loading ? 'Testing...' : 'Run Test'}
            </button>
          </div>
          {method === 'POST' && (
            <textarea
              placeholder="Enter JSON body for POST request..."
              value={requestBody}
              onChange={(e) => setRequestBody(e.target.value)}
              style={{ width: '100%', minHeight: '100px', padding: '12px', borderRadius: '8px', border: '1px solid #2d3748', background: '#0f1419', color: '#e5e7eb', fontSize: '14px' }}
            />
          )}
          <div style={{ marginTop: '16px' }}>
            <label style={{ color: '#9ca3af', fontSize: '14px', marginRight: '8px' }}>Latency Threshold (ms):</label>
            <input
              type="number"
              value={threshold}
              onChange={(e) => setThreshold(Number(e.target.value))}
              style={{ padding: '8px 12px', borderRadius: '8px', border: '1px solid #2d3748', background: '#0f1419', color: '#e5e7eb', fontSize: '14px' }}
            />
          </div>
        </div>

        {/* Latency Chart with Overlay Toggle */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
          <h3 style={{ color: '#f9fafb' }}>Latency Trend</h3>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#9ca3af' }}>
            <input
              type="checkbox"
              checked={overlay}
              onChange={(e) => setOverlay(e.target.checked)}
              style={{ transform: 'scale(1.2)' }}
            />
            Overlay Last 3 Runs
          </label>
        </div>
        <div style={{ height: '320px', background: '#1a202c', borderRadius: '8px', padding: '16px', marginBottom: '24px' }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={overlay ? history.slice(-3) : history}>
              <CartesianGrid strokeDasharray="3 3" stroke="#2d3748" />
              <XAxis dataKey="timeLabel" stroke="#6b7280" />
              <YAxis stroke="#6b7280" />
              <Tooltip contentStyle={{ background: '#0f1419', border: '1px solid #2d3748', color: '#e5e7eb' }} />
              <Area type="monotone" dataKey="latency" stroke="#3b82f6" fillOpacity={0.3} fill="#3b82f6" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Results Table */}
        <div style={{ background: '#1a202c', borderRadius: '12px', border: '1px solid #2d3748', overflow: 'auto', maxHeight: '400px', boxShadow: '0 1px 3px rgba(0,0,0,0.1)', marginBottom: '24px' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '700px' }}>
            <thead style={{ background: '#0f1419', color: '#9ca3af', fontSize: '12px', textTransform: 'uppercase', letterSpacing: '0.5px', fontWeight: '600', borderBottom: '1px solid #2d3748' }}>
              <tr>
                <th style={{ padding: '16px', textAlign: 'left' }}>Endpoint</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Status</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Latency</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Time</th>
                <th style={{ padding: '16px', textAlign: 'center' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ padding: '40px 16px', textAlign: 'center', color: '#6b7280', fontSize: '14px' }}>
                    No API tests yet. Enter a URL and click "Run Test" to start monitoring.
                  </td>
                </tr>
              ) : (
                history.map((item) => (
                  <tr key={item.id} style={{ borderBottom: '1px solid #2d3748', backgroundColor: item.latency > threshold ? '#2d3748' : 'transparent' }}>
                    <td style={{ padding: '16px', fontSize: '13px', color: '#cbd5e1', maxWidth: '300px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      <code style={{ background: '#0f1419', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}>{item.url}</code>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center' }}>
                      <span style={{ display: 'inline-block', padding: '6px 12px', borderRadius: '20px', fontSize: '12px', fontWeight: '600', background: item.status === 200 ? '#064e3b' : item.status >= 400 && item.status < 500 ? '#78350f' : '#7f1d1d', color: item.status === 200 ? '#86efac' : item.status >= 400 && item.status < 500 ? '#fcd34d' : '#fca5a5' }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center', fontWeight: '600', color: getLatencyColor(item.latency), display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                      {item.latency}ms
                      {item.latency > threshold && <AlertTriangle size={16} color="#ef4444" />}
                    </td>
                    <td style={{ padding: '16px', textAlign: 'center', fontSize: '13px', color: '#6b7280' }}>{item.timeLabel}</td>
                    <td style={{ padding: '16px', textAlign: 'center', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px' }}>
                      <button
                        onClick={() => copyToClipboard(item)}
                        style={{ background: 'none', border: 'none', color: copiedId === item.id ? '#10b981' : '#6b7280', cursor: 'pointer', transition: 'color 0.3s ease', padding: '4px', display: 'flex', alignItems: 'center' }}
                      >
                        <Copy size={18} />
                        {copiedId === item.id && <span style={{ fontSize: '11px', marginLeft: '6px', fontWeight: '600' }}>Copied!</span>}
                      </button>
                      <button
                        onClick={() => deleteDoc(doc(db, "api_tests", item.id))}
                        style={{ background: 'none', border: 'none', color: '#6b7280', cursor: 'pointer', transition: 'color 0.3s ease', padding: '4px' }}
                      >
                        <Trash2 size={18} />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Response Viewer */}
        {responseData && (
          <div style={{ background: '#1a202c', padding: '16px', borderRadius: '8px', marginTop: '24px', border: '1px solid #2d3748', color: '#e5e7eb' }}>
            <h3 style={{ marginBottom: '8px', fontSize: '16px', color: '#f9fafb' }}>Response Data:</h3>
            <pre style={{ background: '#0f1419', padding: '12px', borderRadius: '8px', overflowX: 'auto', color: '#10b981' }}>
              {JSON.stringify(responseData, null, 2)}
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
