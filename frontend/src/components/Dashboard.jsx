import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import ReactMarkdown from 'react-markdown';

const Dashboard = () => {
  const [topic, setTopic] = useState('');
  const [status, setStatus] = useState('idle'); // idle, running, done, error
  const [results, setResults] = useState(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [history, setHistory] = useState([]);
  
  const navigate = useNavigate();
  const username = localStorage.getItem('username');
  const userId = localStorage.getItem('userId');

  const fetchHistory = React.useCallback(async () => {
    try {
      const res = await axios.get(`http://localhost:8000/api/history/${userId}`);
      setHistory(res.data);
    } catch (err) {
      console.error("Error fetching history:", err);
    }
  }, [userId]);

  React.useEffect(() => {
    if (userId) fetchHistory();
  }, [userId, fetchHistory]);

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('username');
    navigate('/login');
  };

  const runPipeline = async () => {
    if (!topic.trim()) return;
    
    setStatus('running');
    setResults(null);
    setErrorMsg('');
    
    try {
      const res = await axios.post('http://localhost:8000/api/research', {
        topic,
        user_id: parseInt(userId)
      });
      setResults(res.data);
      setStatus('done');
      fetchHistory(); // Refresh history
    } catch (err) {
      console.error(err);
      setStatus('error');
      setErrorMsg(err.response?.data?.detail || err.message || 'An error occurred');
    }
  };

  // Helper for step card styling
  const getStepClass = (isActive, isDone) => {
    if (isDone) return 'done';
    if (isActive) return 'active';
    return '';
  };

  return (
    <div className="container" style={{ paddingBottom: '4rem' }}>
      {/* ... header and hero ... */}
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '2rem 0', borderBottom: '1px solid var(--border-color)', marginBottom: '3rem' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
          <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: 'linear-gradient(135deg, var(--accent-primary), var(--accent-secondary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 'bold' }}>RM</div>
          <span style={{ fontFamily: 'Space Grotesk', fontWeight: '700', fontSize: '1.2rem', letterSpacing: '0.05em' }}>Research<span className="text-accent">Mind</span></span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <span style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Welcome, <span style={{ color: 'var(--text-primary)' }}>{username}</span></span>
          <button
            onClick={() => navigate('/newsroom')}
            className="btn-outline"
            style={{ padding: '8px 16px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            🗞️ Newsroom
          </button>
          <button onClick={handleLogout} className="btn-outline" style={{ padding: '8px 16px', fontSize: '0.85rem' }}>Logout</button>
        </div>
      </header>

      {/* Hero */}
      <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
        <h1 className="text-glow" style={{ fontSize: 'clamp(2.5rem, 5vw, 4rem)', marginBottom: '1rem' }}>
          Discover the <span className="text-accent">Unknown</span>
        </h1>
        <p style={{ color: 'var(--text-secondary)', maxWidth: '600px', margin: '0 auto', fontSize: '1.1rem', lineHeight: '1.6' }}>
          Four specialized AI agents collaborate to deliver a polished research report on any topic you choose.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '2rem' }} className="main-grid">
        <style>{`
          @media (min-width: 900px) {
            .main-grid { grid-template-columns: 1.5fr 1fr; }
          }
          
          .step-card {
            background: rgba(255,255,255,0.02);
            border: 1px solid var(--border-color);
            border-radius: var(--radius-md);
            padding: 1.5rem;
            margin-bottom: 1rem;
            position: relative;
            overflow: hidden;
            transition: all 0.3s ease;
          }
          .step-card.active {
            border-color: rgba(255,90,31,0.5);
            background: rgba(255,90,31,0.05);
            box-shadow: 0 0 20px rgba(255,90,31,0.1);
          }
          .step-card.done {
            border-color: rgba(0,255,157,0.4);
            background: rgba(0,255,157,0.03);
          }
          .step-card::before {
            content: '';
            position: absolute;
            left: 0; top: 0; bottom: 0;
            width: 4px;
            background: rgba(255,255,255,0.05);
            transition: all 0.3s ease;
          }
          .step-card.active::before { background: var(--accent-primary); box-shadow: 0 0 10px var(--accent-primary); }
          .step-card.done::before { background: var(--accent-secondary); box-shadow: 0 0 10px var(--accent-secondary); }
          
          .markdown-body {
            color: var(--text-primary);
            line-height: 1.8;
            font-size: 1.05rem;
          }
          .markdown-body h1, .markdown-body h2, .markdown-body h3 {
            margin-top: 2rem;
            margin-bottom: 1rem;
            color: var(--text-primary);
            border-bottom: 1px solid var(--border-color);
            padding-bottom: 0.5rem;
          }
          .markdown-body ul, .markdown-body ol {
            padding-left: 1.5rem;
            margin-bottom: 1.5rem;
          }
          .markdown-body li {
            margin-bottom: 0.5rem;
          }
          .markdown-body p {
            margin-bottom: 1.5rem;
          }
          .markdown-body a {
            color: var(--accent-primary);
            text-decoration: none;
          }
          .markdown-body a:hover {
            text-decoration: underline;
          }
          .history-item {
            padding: 1rem;
            border-bottom: 1px solid var(--border-color);
            cursor: pointer;
            transition: background 0.2s;
          }
          .history-item:hover {
            background: rgba(255,255,255,0.05);
          }
        `}</style>

        {/* Left Column: Input */}
        <div>
          <div className="glass-card" style={{ padding: '2.5rem', marginBottom: '2rem' }}>
            <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ color: 'var(--accent-primary)' }}>✦</span> Start Research
            </h3>
            <div style={{ marginBottom: '2rem' }}>
              <label className="input-label">Research Topic</label>
              <input 
                type="text" 
                className="input-field" 
                placeholder="e.g. Quantum computing breakthroughs in 2025" 
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                disabled={status === 'running'}
                style={{ fontSize: '1.1rem', padding: '16px' }}
              />
            </div>
            <button 
              onClick={runPipeline} 
              className="btn-primary" 
              style={{ width: '100%', padding: '16px' }}
              disabled={status === 'running' || !topic.trim()}
            >
              {status === 'running' ? 'Pipeline Running...' : '⚡ Run Pipeline'}
            </button>
            
            {status === 'error' && (
               <div style={{ marginTop: '1rem', color: '#ff6b6b', background: 'rgba(255,50,50,0.1)', padding: '1rem', borderRadius: 'var(--radius-sm)' }}>
                 <strong>Error:</strong> {errorMsg}
               </div>
            )}
          </div>
          
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', marginRight: '0.5rem' }}>TRY →</span>
            {["LLM agents 2025", "CRISPR gene editing", "Fusion energy progress"].map((ex) => (
              <span key={ex} 
                    onClick={() => { if(status !== 'running') setTopic(ex); }}
                    style={{ background: 'rgba(255,255,255,0.05)', padding: '6px 12px', borderRadius: '20px', fontSize: '0.8rem', cursor: status==='running'?'not-allowed':'pointer', color: 'var(--text-secondary)' }}>
                {ex}
              </span>
            ))}
          </div>
        </div>

        {/* Right Column: Pipeline Status & History */}
        <div>
          <h3 style={{ marginBottom: '1.5rem', fontFamily: 'Space Grotesk' }}>Pipeline Status</h3>
          
          <div className={`step-card ${getStepClass(status === 'running', status === 'done')}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: '600' }}><span style={{ color: 'var(--accent-primary)', marginRight: '10px' }}>01</span>Search Agent</span>
              {status === 'running' && <span style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 'bold' }}>● RUNNING</span>}
              {status === 'done' && <span style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>✓ DONE</span>}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>Gathers recent web information via Tavily API.</p>
          </div>

          <div className={`step-card ${getStepClass(status === 'running', status === 'done')}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: '600' }}><span style={{ color: 'var(--accent-primary)', marginRight: '10px' }}>02</span>Reader Agent</span>
              {status === 'running' && <span style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 'bold' }}>● RUNNING</span>}
              {status === 'done' && <span style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>✓ DONE</span>}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>Scrapes & extracts deep content using BeautifulSoup.</p>
          </div>

          <div className={`step-card ${getStepClass(status === 'running', status === 'done')}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: '600' }}><span style={{ color: 'var(--accent-primary)', marginRight: '10px' }}>03</span>Writer Chain</span>
              {status === 'running' && <span style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 'bold' }}>● RUNNING</span>}
              {status === 'done' && <span style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>✓ DONE</span>}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>Drafts the full research report using Gemini Flash.</p>
          </div>

          <div className={`step-card ${getStepClass(status === 'running', status === 'done')}`}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.5rem' }}>
              <span style={{ fontWeight: '600' }}><span style={{ color: 'var(--accent-primary)', marginRight: '10px' }}>04</span>Critic Chain</span>
              {status === 'running' && <span style={{ color: 'var(--accent-primary)', fontSize: '0.8rem', fontWeight: 'bold' }}>● RUNNING</span>}
              {status === 'done' && <span style={{ color: 'var(--accent-secondary)', fontSize: '0.8rem', fontWeight: 'bold' }}>✓ DONE</span>}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', margin: 0 }}>Reviews & scores the report.</p>
          </div>

          {/* History Section */}
          <div className="glass-card" style={{ marginTop: '2rem', padding: '1.5rem', maxHeight: '300px', overflowY: 'auto' }}>
            <h4 style={{ marginBottom: '1rem', fontSize: '0.9rem', color: 'var(--text-secondary)', textTransform: 'uppercase', letterSpacing: '0.1em' }}>Research History</h4>
            {history.length > 0 ? (
              history.map((item) => (
                <div key={item.id} className="history-item" onClick={() => { setResults(item); setStatus('done'); setTopic(item.topic); }}>
                  <div style={{ fontSize: '0.9rem', fontWeight: '500', marginBottom: '2px' }}>{item.topic}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>ID: #{item.id}</div>
                </div>
              ))
            ) : (
              <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>No history found.</p>
            )}
          </div>
        </div>
      </div>

      {/* Results */}
      {status === 'done' && results && (
        <div style={{ marginTop: '4rem', animation: 'fadeIn 0.5s ease' }}>
          <style>{`@keyframes fadeIn { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }`}</style>
          
          <h2 style={{ marginBottom: '2rem', textAlign: 'center' }}>Research <span className="text-accent">Results</span></h2>
          
          <div className="glass-card" style={{ padding: '3rem', marginBottom: '2rem', borderTop: '4px solid var(--accent-primary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
              <div style={{ background: 'rgba(255,90,31,0.2)', padding: '8px', borderRadius: '8px', color: 'var(--accent-primary)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
              </div>
              <h3 style={{ margin: 0 }}>Final Report</h3>
            </div>
            <div className="markdown-body">
              <ReactMarkdown>{results.report}</ReactMarkdown>
            </div>
          </div>

          <div className="glass-card" style={{ padding: '3rem', borderTop: '4px solid var(--accent-secondary)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '2rem' }}>
              <div style={{ background: 'rgba(0,255,157,0.2)', padding: '8px', borderRadius: '8px', color: 'var(--accent-secondary)' }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
              </div>
              <h3 style={{ margin: 0 }}>Critic Feedback</h3>
            </div>
            <div className="markdown-body" style={{ color: 'var(--text-secondary)' }}>
              <ReactMarkdown>{results.critic_feedback}</ReactMarkdown>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
