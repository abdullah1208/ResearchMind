import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';

// ─── News Sections ────────────────────────────────────────────────────────────
const SECTIONS = [
  { id: 'technology',   label: 'Technology',    icon: '💻', query: 'technology',           color: '#6366f1' },
  { id: 'ai',           label: 'Artificial AI', icon: '🤖', query: 'artificial intelligence', color: '#ff5a1f' },
  { id: 'science',      label: 'Science',       icon: '🔬', query: 'science breakthrough',  color: '#00ff9d' },
  { id: 'space',        label: 'Space',         icon: '🚀', query: 'space NASA',            color: '#a78bfa' },
  { id: 'health',       label: 'Health',        icon: '🧬', query: 'health medicine',       color: '#f43f5e' },
  { id: 'world',        label: 'World News',    icon: '🌍', query: 'world news',            color: '#38bdf8' },
  { id: 'business',     label: 'Business',      icon: '📈', query: 'business economy',      color: '#fb923c' },
  { id: 'environment',  label: 'Environment',   icon: '🌿', query: 'climate environment',   color: '#4ade80' },
];

// ─── GNews API key ───────────────────────────────────────────────────────────
// Free tier: https://gnews.io  (10 req/hour, 100 req/day)
const GNEWS_API_KEY = '1b700ea95e7355ae48c5836eae0a9f2a';

// Fallback mock data when API isn't available (demo mode)
const MOCK_ARTICLES = [
  {
    title: 'Breakthrough in Quantum Computing Achieved',
    description: 'Scientists have announced a major leap forward in quantum computing, solving problems in minutes that would take conventional computers thousands of years.',
    source: { name: 'Tech Review' },
    publishedAt: new Date().toISOString(),
    urlToImage: null,
    url: 'https://www.technologyreview.com',
    author: 'Dr. Alan Turing'
  },
  {
    title: 'AI Models Now Capable of Real-Time Scientific Discovery',
    description: 'Large language models are being used to accelerate drug discovery, materials science and climate modeling at unprecedented speeds.',
    source: { name: 'Nature' },
    publishedAt: new Date().toISOString(),
    urlToImage: null,
    url: 'https://www.nature.com',
    author: 'Research Team'
  },
  {
    title: 'New Satellite Constellation to Provide Global Internet Coverage',
    description: 'A new network of low-earth orbit satellites promises to deliver high-speed internet to even the most remote corners of the planet.',
    source: { name: 'Space News' },
    publishedAt: new Date().toISOString(),
    urlToImage: null,
    url: 'https://spacenews.com',
    author: 'Jane Doe'
  },
  {
    title: 'Global Temperatures Hit Record High for Third Consecutive Year',
    description: 'Climate scientists warn that without immediate action, extreme weather events will become the new normal across every continent.',
    source: { name: 'Climate Monitor' },
    publishedAt: new Date().toISOString(),
    urlToImage: null,
    url: 'https://www.climate.gov',
    author: 'Climate Desk'
  },
  {
    title: 'Revolutionary Battery Technology Doubles EV Range',
    description: 'A startup has demonstrated solid-state batteries that can power electric vehicles for over 1,000 miles on a single charge.',
    source: { name: 'EV World' },
    publishedAt: new Date().toISOString(),
    urlToImage: null,
    url: 'https://www.evworld.com',
    author: 'Mark Chen'
  },
  {
    title: 'New CRISPR Therapy Cures Rare Genetic Disease in Clinical Trial',
    description: 'Gene-editing technology successfully eliminated a hereditary disorder in 100% of trial participants, marking a milestone in precision medicine.',
    source: { name: 'MedScape' },
    publishedAt: new Date().toISOString(),
    urlToImage: null,
    url: 'https://www.medscape.com',
    author: 'Dr. Sarah Lee'
  },
];

// ─── Gradient color palettes for card placeholders ───────────────────────────
const CARD_GRADIENTS = [
  'linear-gradient(135deg, #1e1b4b 0%, #312e81 100%)',
  'linear-gradient(135deg, #1c1917 0%, #292524 100%)',
  'linear-gradient(135deg, #0c0a09 0%, #1c1917 100%)',
  'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
  'linear-gradient(135deg, #111827 0%, #1f2937 100%)',
  'linear-gradient(135deg, #042f2e 0%, #134e4a 100%)',
];

// ─── Utility: Format date ────────────────────────────────────────────────────
const formatDate = (dateStr) => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
};

// ─── Single News Card ────────────────────────────────────────────────────────
const NewsCard = ({ article, index, accentColor }) => {
  const [imgError, setImgError] = useState(false);
  const gradient = CARD_GRADIENTS[index % CARD_GRADIENTS.length];

  const handleClick = () => {
    if (article.url && article.url !== '#') {
      window.open(article.url, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <article
      onClick={handleClick}
      style={{
        background: 'rgba(255,255,255,0.02)',
        border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: '14px',
        overflow: 'hidden',
        cursor: 'pointer',
        transition: 'all 0.35s cubic-bezier(0.4, 0, 0.2, 1)',
        display: 'flex',
        flexDirection: 'column',
        position: 'relative',
      }}
      className="news-card"
    >
      {/* Thumbnail */}
      <div style={{
        height: '180px',
        background: gradient,
        position: 'relative',
        overflow: 'hidden',
        flexShrink: 0,
      }}>
        {article.urlToImage && !imgError ? (
          <img
            src={article.urlToImage}
            alt={article.title}
            onError={() => setImgError(true)}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        ) : (
          <div style={{
            width: '100%', height: '100%',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '3rem', opacity: 0.3,
          }}>
            📰
          </div>
        )}
        {/* Source badge */}
        <div style={{
          position: 'absolute', top: '10px', left: '10px',
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          color: '#fff', padding: '3px 10px', borderRadius: '20px',
          fontSize: '0.7rem', fontWeight: '600', letterSpacing: '0.05em',
        }}>
          {article.source?.name || 'Unknown'}
        </div>
        {/* External link indicator */}
        <div style={{
          position: 'absolute', top: '10px', right: '10px',
          background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)',
          color: accentColor, padding: '3px 8px', borderRadius: '20px',
          fontSize: '0.7rem',
        }}>
          ↗ Read
        </div>
      </div>

      {/* Content */}
      <div style={{ padding: '1.2rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
        <h3 style={{
          fontSize: '0.95rem', fontWeight: '600', lineHeight: '1.4',
          color: '#f0f0f0', margin: 0,
          display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden',
        }}>
          {article.title}
        </h3>
        {article.description && (
          <p style={{
            fontSize: '0.82rem', color: '#888', lineHeight: '1.5', margin: 0, flex: 1,
            display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', overflow: 'hidden',
          }}>
            {article.description}
          </p>
        )}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          marginTop: '0.5rem', paddingTop: '0.5rem', borderTop: '1px solid rgba(255,255,255,0.05)',
        }}>
          <span style={{ fontSize: '0.75rem', color: '#555' }}>
            {article.publishedAt ? formatDate(article.publishedAt) : ''}
          </span>
          {article.author && (
            <span style={{ fontSize: '0.75rem', color: '#555', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {article.author}
            </span>
          )}
        </div>
      </div>
    </article>
  );
};

// ─── Main Newsroom Component ──────────────────────────────────────────────────
const Newsroom = () => {
  const [activeSection, setActiveSection] = useState(SECTIONS[0]);
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const navigate = useNavigate();
  const username = localStorage.getItem('username');

  const fetchNews = useCallback(async (section) => {
    setLoading(true);
    setError('');
    setArticles([]);

    const query = encodeURIComponent(section.query);

    try {
      const response = await fetch(
        `https://gnews.io/api/v4/search?q=${query}&lang=en&max=10&sortby=publishedAt&apikey=${GNEWS_API_KEY}`
      );

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData?.errors?.[0] || `HTTP ${response.status}`);
      }

      const data = await response.json();

      if (data.articles && data.articles.length > 0) {
        setArticles(data.articles.map(a => ({
          title: a.title,
          description: a.description,
          source: { name: a.source?.name || 'GNews' },
          publishedAt: a.publishedAt,
          urlToImage: a.image,
          url: a.url,
          author: a.source?.name || null,
        })));
      } else {
        // API succeeded but returned zero results — show empty state, not mock
        setArticles([]);
      }
    } catch (err) {
      console.error('[Newsroom] fetch error:', err);
      // Fall back to curated mock data so the page is never blank
      const shuffled = [...MOCK_ARTICLES].sort(() => Math.random() - 0.5);
      setArticles(shuffled);
      setError(`Live feed unavailable (${err.message}). Showing sample articles.`);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNews(activeSection);
  }, [activeSection, fetchNews]);

  const handleSectionClick = (section) => {
    setActiveSection(section);
    setSearchQuery('');
  };

  const filteredArticles = searchQuery
    ? articles.filter(a =>
        a.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        a.description?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : articles;

  return (
    <>
      <style>{`
        @keyframes shimmer {
          0% { background-position: -200% 0; }
          100% { background-position: 200% 0; }
        }
        @keyframes fadeSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .news-card {
          animation: fadeSlideUp 0.4s ease both;
        }
        .news-card:hover {
          transform: translateY(-4px) !important;
          border-color: rgba(255,255,255,0.15) !important;
          box-shadow: 0 16px 40px rgba(0,0,0,0.6) !important;
        }
        .sidebar-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 11px 16px;
          border-radius: 10px;
          cursor: pointer;
          transition: all 0.2s ease;
          font-size: 0.9rem;
          font-weight: 500;
          color: #888;
          border: 1px solid transparent;
          text-decoration: none;
        }
        .sidebar-item:hover {
          background: rgba(255,255,255,0.05);
          color: #e0e0e0;
        }
        .sidebar-item.active {
          background: rgba(255,255,255,0.06);
          color: #f0f0f0;
          border-color: rgba(255,255,255,0.1);
        }
        .skeleton {
          background: linear-gradient(90deg, #1a1a1a 25%, #252525 50%, #1a1a1a 75%);
          background-size: 200% 100%;
          animation: shimmer 1.5s infinite;
          border-radius: 10px;
        }
        .news-search:focus {
          outline: none;
          border-color: rgba(255,255,255,0.2) !important;
          background: rgba(255,255,255,0.06) !important;
        }

        @media (max-width: 768px) {
          .newsroom-layout { flex-direction: column !important; }
          .newsroom-sidebar { width: 100% !important; min-height: unset !important; border-right: none !important; border-bottom: 1px solid rgba(255,255,255,0.06) !important; }
          .news-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={{ minHeight: '100vh', background: '#050505', fontFamily: 'Inter, sans-serif' }}>

        {/* ── Top Nav ── */}
        <header style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 2rem', height: '60px',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
          background: 'rgba(5,5,5,0.9)', backdropFilter: 'blur(12px)',
          position: 'sticky', top: 0, zIndex: 100,
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button
              onClick={() => setSidebarOpen(o => !o)}
              style={{ background: 'none', border: 'none', color: '#888', cursor: 'pointer', fontSize: '1.2rem', padding: '4px' }}
              title="Toggle sidebar"
            >
              ☰
            </button>
            <div style={{
              width: '32px', height: '32px', borderRadius: '50%',
              background: 'linear-gradient(135deg, #ff5a1f, #00ff9d)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontWeight: 'bold', fontSize: '0.75rem',
            }}>RM</div>
            <span style={{ fontFamily: 'Space Grotesk, sans-serif', fontWeight: '700', fontSize: '1.1rem' }}>
              Research<span style={{ color: '#ff5a1f' }}>Mind</span>
            </span>
            <span style={{
              background: 'rgba(255,90,31,0.15)', color: '#ff5a1f',
              padding: '2px 10px', borderRadius: '20px', fontSize: '0.72rem', fontWeight: '600',
              letterSpacing: '0.05em', border: '1px solid rgba(255,90,31,0.3)',
            }}>NEWSROOM</span>
          </div>

          {/* Right side */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <span style={{ color: '#555', fontSize: '0.85rem' }}>
              Hello, <span style={{ color: '#bbb' }}>{username}</span>
            </span>
            <button
              onClick={() => navigate('/')}
              style={{
                background: 'transparent', border: '1px solid rgba(255,255,255,0.12)',
                color: '#aaa', padding: '6px 16px', borderRadius: '8px',
                cursor: 'pointer', fontSize: '0.82rem', fontFamily: 'Space Grotesk, sans-serif',
                transition: 'all 0.2s',
              }}
              onMouseEnter={e => { e.target.style.background = 'rgba(255,255,255,0.06)'; e.target.style.color = '#fff'; }}
              onMouseLeave={e => { e.target.style.background = 'transparent'; e.target.style.color = '#aaa'; }}
            >
              ← Dashboard
            </button>
          </div>
        </header>

        {/* ── Body Layout ── */}
        <div className="newsroom-layout" style={{ display: 'flex', height: 'calc(100vh - 60px)' }}>

          {/* ── Sidebar ── */}
          {sidebarOpen && (
            <aside className="newsroom-sidebar" style={{
              width: '240px', minWidth: '240px',
              borderRight: '1px solid rgba(255,255,255,0.06)',
              overflowY: 'auto', padding: '1.5rem 1rem',
              background: 'rgba(10,10,10,0.6)',
              flexShrink: 0,
            }}>
              <p style={{
                fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.12em',
                color: '#444', textTransform: 'uppercase', marginBottom: '0.75rem', paddingLeft: '16px',
              }}>Categories</p>

              <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                {SECTIONS.map((section) => (
                  <button
                    key={section.id}
                    className={`sidebar-item ${activeSection.id === section.id ? 'active' : ''}`}
                    onClick={() => handleSectionClick(section)}
                    style={{
                      background: activeSection.id === section.id
                        ? `linear-gradient(90deg, ${section.color}18 0%, transparent 100%)`
                        : undefined,
                      borderColor: activeSection.id === section.id
                        ? `${section.color}30`
                        : 'transparent',
                      color: activeSection.id === section.id ? '#f0f0f0' : '#777',
                      fontFamily: 'inherit',
                    }}
                  >
                    <span style={{
                      fontSize: '1.1rem',
                      filter: activeSection.id === section.id ? 'none' : 'grayscale(1) opacity(0.5)',
                      transition: 'filter 0.2s',
                    }}>{section.icon}</span>
                    <span>{section.label}</span>
                    {activeSection.id === section.id && (
                      <span style={{
                        marginLeft: 'auto', width: '6px', height: '6px', borderRadius: '50%',
                        background: section.color, boxShadow: `0 0 8px ${section.color}`,
                      }} />
                    )}
                  </button>
                ))}
              </nav>

              {/* Divider */}
              <div style={{ margin: '1.5rem 0', borderTop: '1px solid rgba(255,255,255,0.05)' }} />

              <p style={{
                fontSize: '0.7rem', fontWeight: '700', letterSpacing: '0.12em',
                color: '#333', textTransform: 'uppercase', marginBottom: '0.75rem', paddingLeft: '16px',
              }}>Info</p>
              <div style={{ padding: '12px 16px', fontSize: '0.78rem', color: '#444', lineHeight: '1.6' }}>
                <p>Live news powered by GNews API.</p>
                <p style={{ marginTop: '6px' }}>Click any card to read the full article.</p>
              </div>
            </aside>
          )}

          {/* ── Main Content ── */}
          <main style={{ flex: 1, overflowY: 'auto', padding: '2rem' }}>

            {/* Section Header */}
            <div style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '4px' }}>
                  <span style={{ fontSize: '2rem' }}>{activeSection.icon}</span>
                  <h1 style={{
                    fontSize: '1.8rem', fontWeight: '700',
                    fontFamily: 'Space Grotesk, sans-serif', margin: 0,
                    background: `linear-gradient(135deg, #fff 30%, ${activeSection.color})`,
                    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                  }}>
                    {activeSection.label}
                  </h1>
                </div>
                <p style={{ color: '#555', fontSize: '0.85rem', margin: 0 }}>
                  Latest stories · {filteredArticles.length} articles
                </p>
              </div>

              {/* Search */}
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: '#555', fontSize: '0.9rem' }}>🔍</span>
                <input
                  className="news-search"
                  type="text"
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  style={{
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.08)',
                    color: '#e0e0e0', padding: '9px 16px 9px 36px',
                    borderRadius: '10px', fontSize: '0.85rem',
                    fontFamily: 'inherit', width: '220px',
                    transition: 'all 0.2s',
                  }}
                />
              </div>
            </div>

            {/* Accent line */}
            <div style={{
              height: '3px', borderRadius: '2px', marginBottom: '2rem',
              background: `linear-gradient(90deg, ${activeSection.color} 0%, transparent 60%)`,
            }} />

            {/* Loading Skeletons */}
            {loading && (
              <div className="news-grid" style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                gap: '1.25rem',
              }}>
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} style={{ borderRadius: '14px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.05)' }}>
                    <div className="skeleton" style={{ height: '180px' }} />
                    <div style={{ padding: '1.2rem', background: 'rgba(255,255,255,0.02)', display: 'flex', flexDirection: 'column', gap: '10px' }}>
                      <div className="skeleton" style={{ height: '16px', borderRadius: '6px', width: '90%' }} />
                      <div className="skeleton" style={{ height: '14px', borderRadius: '6px', width: '75%' }} />
                      <div className="skeleton" style={{ height: '12px', borderRadius: '6px', width: '50%' }} />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {error && !loading && (
              <div style={{
                textAlign: 'center', padding: '4rem 2rem',
                color: '#ff6b6b', background: 'rgba(255,50,50,0.05)',
                borderRadius: '14px', border: '1px solid rgba(255,50,50,0.1)',
              }}>
                <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>⚠️</div>
                <p style={{ fontWeight: '600', marginBottom: '0.5rem' }}>Failed to load news</p>
                <p style={{ fontSize: '0.85rem', color: '#888' }}>{error}</p>
                <button
                  onClick={() => fetchNews(activeSection)}
                  style={{
                    marginTop: '1.5rem', padding: '8px 20px', background: 'rgba(255,50,50,0.15)',
                    border: '1px solid rgba(255,50,50,0.3)', color: '#ff6b6b',
                    borderRadius: '8px', cursor: 'pointer', fontFamily: 'inherit',
                  }}
                >
                  Try Again
                </button>
              </div>
            )}

            {/* News Grid */}
            {!loading && !error && (
              filteredArticles.length > 0 ? (
                <div className="news-grid" style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
                  gap: '1.25rem',
                }}>
                  {filteredArticles.map((article, index) => (
                    <NewsCard
                      key={`${article.url}-${index}`}
                      article={article}
                      index={index}
                      accentColor={activeSection.color}
                    />
                  ))}
                </div>
              ) : (
                <div style={{ textAlign: 'center', padding: '5rem 2rem', color: '#444' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem', filter: 'grayscale(1)' }}>🗞️</div>
                  <p style={{ fontWeight: '600', color: '#666' }}>No articles found</p>
                  <p style={{ fontSize: '0.85rem', marginTop: '0.5rem' }}>Try a different search query</p>
                </div>
              )
            )}
          </main>
        </div>
      </div>
    </>
  );
};

export default Newsroom;
