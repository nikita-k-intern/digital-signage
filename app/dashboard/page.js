'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function Dashboard() {
  const router = useRouter();
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [view, setView] = useState('grid');
  const [filter, setFilter] = useState('all');
  const [search, setSearch] = useState('');

  useEffect(() => {
    fetchSlides();
    const interval = setInterval(fetchSlides, 30000);
    return () => clearInterval(interval);
  }, []);

  async function fetchSlides() {
    try {
      const res = await fetch('/api/slides');
      const data = await res.json();
      setSlides(data);
    } catch (err) {
      console.error('Failed to fetch slides:', err);
    } finally {
      setLoading(false);
    }
  }

  async function seedWithAI() {
    setSeeding(true);
    try {
      const res = await fetch('/api/seed', { method: 'POST' });
      const data = await res.json();
      alert(data.message);
      fetchSlides();
    } catch (err) {
      alert('Seeding failed: ' + err.message);
    } finally {
      setSeeding(false);
    }
  }

  async function archiveSlide(id, e) {
    e.stopPropagation();
    if (!confirm('Archive this slide?')) return;
    await fetch(`/api/slides/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'archived' })
    });
    fetchSlides();
  }

  async function deleteSlide(id, e) {
    e.stopPropagation();
    if (!confirm('Delete this slide permanently?')) return;
    await fetch(`/api/slides/${id}`, { method: 'DELETE' });
    fetchSlides();
  }

  function openStudio(id) {
    window.open(`/studio?id=${id}`, '_blank');
  }

  function newSlide() {
    window.open('/studio', '_blank');
  }

  const filtered = slides
    .filter(s => filter === 'all' || s.status === filter)
    .filter(s => !search || s.title?.toLowerCase().includes(search.toLowerCase()));

  const counts = {
    all: slides.length,
    draft: slides.filter(s => s.status === 'draft').length,
    live: slides.filter(s => s.status === 'live').length,
    archived: slides.filter(s => s.status === 'archived').length,
  };

  const statusColor = {
    draft: '#8888aa',
    live: '#22c55e',
    archived: '#f5a623',
    upcoming: '#547cff'
  };

  const archetypeEmoji = {
    birthday: '🎂', anniversary: '🎉', milestone: '🏆',
    'tech-news': '🤖', market: '📈', festival: '🪔',
    alert: '⚠️', editorial: '📝', leadership: '📣'
  };

  return (
    <div style={{ minHeight: '100vh', background: '#0c0c10', color: '#e8e8f0', fontFamily: "'Instrument Sans', sans-serif", overflow: 'auto' }}>

      {/* TOPBAR */}
      <div style={{ background: '#13131a', borderBottom: '1px solid #222232', padding: '0 24px', height: 52, display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16 }}>
            App<span style={{ color: '#547cff' }}>Helix</span>
          </span>
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '0.14em', textTransform: 'uppercase', color: '#6b6b88' }}>
            Signage CMS
          </span>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <button onClick={() => router.push('/signage')} style={btnStyle('#1a2540', '#547cff')}>📺 View Signage</button>
          <button onClick={seedWithAI} disabled={seeding} style={btnStyle('#1a2a1a', '#22c55e')}>
            {seeding ? '⏳ Seeding…' : '🤖 Seed with AI'}
          </button>
          <button onClick={newSlide} style={{ ...btnStyle('#1a2540', '#547cff'), background: '#547cff', color: 'white' }}>+ New Slide</button>
        </div>
      </div>

      <div style={{ padding: '24px 24px 48px' }}>

        {/* STATS ROW */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: 14, marginBottom: 24 }}>
          {[
            { label: 'Total', value: counts.all, color: '#547cff', icon: '📋' },
            { label: 'Live', value: counts.live, color: '#22c55e', icon: '📺' },
            { label: 'Draft', value: counts.draft, color: '#8888aa', icon: '📝' },
            { label: 'Archived', value: counts.archived, color: '#f5a623', icon: '📦' },
          ].map(s => (
            <div key={s.label} style={{ background: '#13131a', border: '1px solid #222232', borderRadius: 12, padding: '18px 20px', borderTop: `2px solid ${s.color}` }}>
              <div style={{ fontSize: 20, marginBottom: 6 }}>{s.icon}</div>
              <div style={{ fontSize: 28, fontWeight: 800, color: '#fff' }}>{s.value}</div>
              <div style={{ fontSize: 12, color: '#6b6b88' }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* FILTERS + SEARCH + VIEW TOGGLE */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, gap: 12, flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'live', 'draft', 'archived'].map(f => (
              <button key={f} onClick={() => setFilter(f)}
                style={{ padding: '5px 14px', borderRadius: 20, border: '1px solid', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
                  background: filter === f ? '#547cff' : 'transparent',
                  borderColor: filter === f ? '#547cff' : '#222232',
                  color: filter === f ? 'white' : '#6b6b88'
                }}>
                {f.charAt(0).toUpperCase() + f.slice(1)} {counts[f] !== undefined ? `(${counts[f]})` : ''}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <input
              placeholder="🔍 Search slides…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ background: '#13131a', border: '1px solid #222232', borderRadius: 8, padding: '6px 12px', color: '#e8e8f0', fontSize: 13, outline: 'none', fontFamily: 'inherit', width: 200 }}
            />
            <div style={{ display: 'flex', background: '#13131a', border: '1px solid #222232', borderRadius: 8, overflow: 'hidden' }}>
              {['grid', 'list'].map(v => (
                <button key={v} onClick={() => setView(v)}
                  style={{ padding: '6px 12px', border: 'none', cursor: 'pointer', fontFamily: 'inherit', fontSize: 12, fontWeight: 600,
                    background: view === v ? '#547cff' : 'transparent',
                    color: view === v ? 'white' : '#6b6b88'
                  }}>
                  {v === 'grid' ? '⊞ Grid' : '☰ List'}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* LOADING */}
        {loading && (
          <div style={{ textAlign: 'center', padding: 80, color: '#6b6b88' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>⏳</div>
            Loading slides…
          </div>
        )}

        {/* EMPTY STATE */}
        {!loading && filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: 80, color: '#6b6b88' }}>
            <div style={{ fontSize: 48, marginBottom: 12 }}>📭</div>
            <div style={{ fontSize: 16, fontWeight: 700, color: '#e8e8f0', marginBottom: 8 }}>No slides yet</div>
            <div style={{ fontSize: 13, marginBottom: 24 }}>Click "Seed with AI" to generate your first batch, or "New Slide" to create one.</div>
            <button onClick={seedWithAI} style={{ ...btnStyle('#1a2a1a', '#22c55e'), padding: '10px 24px', fontSize: 14 }}>
              🤖 Seed with AI
            </button>
          </div>
        )}

        {/* GRID VIEW */}
        {!loading && filtered.length > 0 && view === 'grid' && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {filtered.map(slide => (
              <div key={slide._id}
                onClick={() => openStudio(slide._id)}
                style={{ background: '#13131a', border: '1px solid #222232', borderRadius: 12, overflow: 'hidden', cursor: 'pointer', transition: 'all 0.15s' }}
                onMouseEnter={e => e.currentTarget.style.borderColor = '#547cff'}
                onMouseLeave={e => e.currentTarget.style.borderColor = '#222232'}
              >
                {/* THUMBNAIL */}
                <div style={{ position: 'relative', aspectRatio: '16/9', background: '#0c0c10', overflow: 'hidden' }}>
                  <iframe
                    srcDoc={slide.html}
                    style={{ width: 1920, height: 1080, border: 'none', transform: 'scale(0.1458)', transformOrigin: 'top left', pointerEvents: 'none' }}
                    sandbox="allow-scripts"
                  />
                  {/* STATUS BADGE */}
                  <div style={{ position: 'absolute', top: 8, right: 8, fontSize: 10, fontWeight: 700, padding: '2px 8px', borderRadius: 20, background: 'rgba(0,0,0,0.7)', color: statusColor[slide.status] || '#8888aa', border: `1px solid ${statusColor[slide.status] || '#444'}` }}>
                    {slide.status === 'live' ? '🟢' : slide.status === 'draft' ? '⚪' : '📦'} {slide.status}
                  </div>
                </div>

                {/* CARD BODY */}
                <div style={{ padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 6 }}>
                    <div style={{ fontSize: 13.5, fontWeight: 700, color: '#e8e8f0', lineHeight: 1.3, flex: 1 }}>
                      {archetypeEmoji[slide.archetype] || '📄'} {slide.title || 'Untitled'}
                    </div>
                  </div>
                  <div style={{ fontSize: 11, color: '#6b6b88', marginBottom: 10, display: 'flex', gap: 8 }}>
                    <span style={{ background: '#1a1a2a', border: '1px solid #222232', padding: '1px 7px', borderRadius: 5 }}>{slide.archetype || 'general'}</span>
                    <span>v{slide.version || 1}</span>
                    <span>{new Date(slide.createdAt).toLocaleDateString('en-IN')}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button onClick={e => { e.stopPropagation(); openStudio(slide._id); }}
                      style={{ flex: 1, padding: '5px 0', borderRadius: 6, border: '1px solid #222232', background: 'transparent', color: '#547cff', fontSize: 12, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit' }}>
                      ✏ Edit
                    </button>
                    <button onClick={e => archiveSlide(slide._id, e)}
                      style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid #222232', background: 'transparent', color: '#6b6b88', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                      📦
                    </button>
                    <button onClick={e => deleteSlide(slide._id, e)}
                      style={{ padding: '5px 10px', borderRadius: 6, border: '1px solid rgba(239,68,68,0.2)', background: 'transparent', color: '#ef4444', fontSize: 12, cursor: 'pointer', fontFamily: 'inherit' }}>
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* LIST VIEW */}
        {!loading && filtered.length > 0 && view === 'list' && (
          <div style={{ background: '#13131a', border: '1px solid #222232', borderRadius: 12, overflow: 'hidden' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #222232' }}>
                  {['Title', 'Type', 'Status', 'Version', 'Created', 'Published', 'Actions'].map(h => (
                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 10, fontWeight: 700, letterSpacing: '0.1em', textTransform: 'uppercase', color: '#6b6b88' }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(slide => (
                  <tr key={slide._id}
                    onClick={() => openStudio(slide._id)}
                    style={{ borderBottom: '1px solid #222232', cursor: 'pointer' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#1a1a24'}
                    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                  >
                    <td style={{ padding: '12px 16px', fontSize: 13.5, fontWeight: 600 }}>
                      {archetypeEmoji[slide.archetype] || '📄'} {slide.title || 'Untitled'}
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 11, background: '#1a1a2a', border: '1px solid #222232', padding: '2px 8px', borderRadius: 5, color: '#8888aa' }}>{slide.archetype || 'general'}</span>
                    </td>
                    <td style={{ padding: '12px 16px' }}>
                      <span style={{ fontSize: 11, fontWeight: 700, color: statusColor[slide.status] || '#8888aa' }}>
                        {slide.status === 'live' ? '🟢' : slide.status === 'draft' ? '⚪' : '📦'} {slide.status}
                      </span>
                    </td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#6b6b88' }}>v{slide.version || 1}</td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#6b6b88' }}>{new Date(slide.createdAt).toLocaleDateString('en-IN')}</td>
                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#6b6b88' }}>{slide.publishedAt ? new Date(slide.publishedAt).toLocaleDateString('en-IN') : '—'}</td>
                    <td style={{ padding: '12px 16px' }}>
                      <div style={{ display: 'flex', gap: 6 }} onClick={e => e.stopPropagation()}>
                        <button onClick={() => openStudio(slide._id)} style={btnStyle('#1a1a2a', '#547cff')}>✏ Edit</button>
                        <button onClick={e => archiveSlide(slide._id, e)} style={btnStyle('#1a1a2a', '#6b6b88')}>📦</button>
                        <button onClick={e => deleteSlide(slide._id, e)} style={btnStyle('rgba(239,68,68,0.08)', '#ef4444')}>🗑</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

function btnStyle(bg, color) {
  return {
    background: bg,
    color,
    border: `1px solid ${color}44`,
    padding: '5px 12px',
    borderRadius: 7,
    fontSize: 12,
    fontWeight: 600,
    cursor: 'pointer',
    fontFamily: 'inherit',
    whiteSpace: 'nowrap'
  };
}