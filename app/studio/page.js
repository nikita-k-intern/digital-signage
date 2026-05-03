'use client';

import { useEffect, useState, useRef, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

// ── TEMPLATES ──────────────────────────────────────────────────
const tplLogo = `<div style="position:absolute;top:18px;left:24px;z-index:99;font-family:'Inter',sans-serif;font-size:13px;font-weight:700;color:rgba(255,255,255,0.35);letter-spacing:0.08em">AppHelix</div>`;
const base = `<!doctype html><html><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700;800&display=swap" rel="stylesheet"><style>*{margin:0;padding:0;box-sizing:border-box}body{width:1920px;height:1080px;overflow:hidden;position:relative;color:#fff;font-family:'Space Grotesk',sans-serif}`;

function buildTpl(name) {
  if (name === 'birthday') return base +
    `body{background:linear-gradient(135deg,#1a0533,#2d1060,#0f0f2e);display:flex;align-items:center;justify-content:center}` +
    `.c{text-align:center;display:flex;flex-direction:column;align-items:center;gap:28px;position:relative;z-index:2}` +
    `.av{width:220px;height:220px;border-radius:50%;background:linear-gradient(135deg,#7c3aed,#547cff);display:flex;align-items:center;justify-content:center;font-size:72px;font-weight:800;border:4px solid rgba(255,255,255,0.2);box-shadow:0 0 60px rgba(124,58,237,0.5)}` +
    `.nm{font-size:80px;font-weight:800;letter-spacing:-2px}` +
    `.msg{font-size:32px;color:rgba(255,255,255,0.6)}` +
    `.qr{margin-top:8px;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.1);border-radius:16px;padding:16px 24px;font-size:18px;color:rgba(255,255,255,0.4)}` +
    `</style></head><body>` + tplLogo +
    `<div class="c"><div class="av">NK</div>` +
    `<div class="nm">Happy Birthday, Nikita! 🎂</div>` +
    `<div class="msg">Wishing you a wonderful day from the entire AppHelix family</div>` +
    `<div class="qr">📱 Scan to wish on Teams</div></div></body></html>`;

  if (name === 'anniversary') return base +
    `body{background:linear-gradient(135deg,#0a0e1a,#1a1400,#0a0e1a);display:flex;align-items:center;justify-content:center}` +
    `.c{text-align:center;display:flex;flex-direction:column;align-items:center;gap:32px;position:relative;z-index:2}` +
    `.badge{background:rgba(245,166,35,0.15);border:1px solid rgba(245,166,35,0.3);color:#f5a623;font-size:16px;font-weight:700;text-transform:uppercase;letter-spacing:4px;padding:10px 28px;border-radius:30px}` +
    `.yr{font-size:120px;font-weight:800;color:#f5a623;line-height:1;letter-spacing:-4px}` +
    `.nm{font-size:48px;font-weight:600;color:#fff}` +
    `.dp{display:inline-block;background:rgba(255,255,255,0.06);border:1px solid rgba(255,255,255,0.08);padding:8px 22px;border-radius:10px;font-size:18px;color:rgba(255,255,255,0.5);letter-spacing:1px}` +
    `</style></head><body>` + tplLogo +
    `<div class="c"><div class="badge">⭐ Work Anniversary</div>` +
    `<div class="yr">2</div>` +
    `<div class="nm">Congratulations, Sweta! 🎉</div>` +
    `<div class="dp">Engineering · Platform Team</div></div></body></html>`;

  if (name === 'milestone') return base +
    `body{background:#0a0e1a;display:flex;align-items:center;justify-content:center}` +
    `.orb{position:absolute;border-radius:50%;filter:blur(80px)}.o1{width:500px;height:500px;background:rgba(84,124,255,0.2);top:-100px;right:-100px}.o2{width:400px;height:400px;background:rgba(124,58,237,0.15);bottom:-50px;left:10%}` +
    `.c{position:relative;z-index:2;text-align:center;display:flex;flex-direction:column;align-items:center;gap:36px}` +
    `.lbl{font-size:18px;font-weight:600;text-transform:uppercase;letter-spacing:5px;color:#93bbff}` +
    `.st{font-size:76px;font-weight:800;color:#fff;letter-spacing:-2px;line-height:1.1}` +
    `.st em{color:#93bbff;margin:0 20px;font-style:normal;font-weight:400;font-size:56px}` +
    `.qt{font-size:28px;font-style:italic;color:rgba(255,255,255,0.5);max-width:800px;line-height:1.6}` +
    `.qt strong{font-style:normal;color:rgba(255,255,255,0.8)}` +
    `</style></head><body>` + tplLogo +
    `<div class="orb o1"></div><div class="orb o2"></div>` +
    `<div class="c"><div class="lbl">Company Milestone</div>` +
    `<div class="st">400 Employees<em>·</em>200 Agents<em>·</em>2026</div>` +
    `<div class="qt">"Let's set an even bigger target"<br><strong>— CEO Aurobindo Nanda</strong></div>` +
    `</div></body></html>`;

  if (name === 'technews') return base +
    `body{background:#0f0f0f;display:flex;align-items:center;justify-content:center;padding:0 140px}` +
    `.card{background:linear-gradient(145deg,#18181b,#1f1f23);border:1px solid rgba(255,255,255,0.07);border-radius:28px;padding:72px 80px;max-width:1100px;width:100%;display:flex;gap:60px;align-items:flex-start}` +
    `.bd{flex:1}.pill{display:inline-block;background:rgba(84,124,255,0.15);color:#93bbff;font-size:14px;font-weight:600;text-transform:uppercase;letter-spacing:2px;padding:8px 20px;border-radius:20px;margin-bottom:24px}` +
    `.hl{font-size:56px;font-weight:700;line-height:1.1;margin-bottom:24px}` +
    `.sm{font-size:24px;line-height:1.6;color:rgba(255,255,255,0.55);margin-bottom:28px}.src{font-size:15px;color:rgba(255,255,255,0.3)}` +
    `.qrs{display:flex;flex-direction:column;align-items:center;gap:12px;flex-shrink:0;margin-top:16px}` +
    `.qrb{width:160px;height:160px;border-radius:16px;background:#fff;display:flex;align-items:center;justify-content:center;font-size:13px;color:#333;text-align:center;padding:10px}` +
    `</style></head><body>` + tplLogo +
    `<div class="card"><div class="bd"><div class="pill">Tech Update</div>` +
    `<div class="hl">Anthropic Releases<br>Claude Opus 4.7</div>` +
    `<div class="sm">The latest flagship model brings major improvements in reasoning, coding, and agentic capabilities.</div>` +
    `<div class="src">Source: Anthropic Blog</div></div>` +
    `<div class="qrs"><div class="qrb">📱 Scan to learn more</div></div>` +
    `</div></body></html>`;

  if (name === 'market') return base +
    `body{background:#0a0a0f;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:0 120px}` +
    `.hdr{display:flex;align-items:baseline;gap:16px;margin-bottom:48px;width:100%;max-width:1200px}` +
    `.ht{font-size:40px;font-weight:700}.hg{font-size:15px;color:rgba(255,255,255,0.3)}` +
    `.grid{width:100%;max-width:1200px;display:flex;flex-direction:column;gap:18px}` +
    `.row{display:flex;align-items:center;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.05);border-radius:18px;padding:32px 48px;gap:28px}` +
    `.ic{width:60px;height:60px;border-radius:14px;display:flex;align-items:center;justify-content:center;font-size:28px;flex-shrink:0}` +
    `.nm{font-size:26px;font-weight:600;flex:1}.pr{font-size:36px;font-weight:700;margin-right:24px}` +
    `.ch{font-size:22px;font-weight:600;padding:8px 20px;border-radius:10px;min-width:120px;text-align:center}` +
    `.up{background:rgba(34,197,94,0.12);color:#22c55e}.vo{background:rgba(234,179,8,0.12);color:#eab308}` +
    `</style></head><body>` + tplLogo +
    `<div class="hdr"><div class="ht">Market Pulse</div><div class="hg">Live Data (Illustrative)</div></div>` +
    `<div class="grid">` +
    `<div class="row"><div class="ic" style="background:rgba(245,166,35,0.12)">🥇</div><div class="nm">Gold</div><div class="pr" style="color:#f5a623">₹7,842</div><div class="ch up">↑ 2.4%</div></div>` +
    `<div class="row"><div class="ic" style="background:rgba(148,163,184,0.12)">🥈</div><div class="nm">Silver</div><div class="pr" style="color:#94a3b8">₹98.50</div><div class="ch up">↑ 1.8%</div></div>` +
    `<div class="row"><div class="ic" style="background:rgba(84,124,255,0.12)">📊</div><div class="nm">Tech Stocks (NIFTY IT)</div><div class="pr" style="color:#818cf8">38,240</div><div class="ch vo">⚠ Volatile</div></div>` +
    `</div></body></html>`;

  if (name === 'festival') return base +
    `body{background:linear-gradient(135deg,#1a0a00,#3d1a00,#1a0a00);display:flex;align-items:center;justify-content:center}` +
    `.c{text-align:center;z-index:2;position:relative;display:flex;flex-direction:column;align-items:center;gap:32px}` +
    `.icon{font-size:120px;animation:float 3s ease-in-out infinite}` +
    `@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-20px)}}` +
    `.title{font-size:96px;font-weight:800;background:linear-gradient(90deg,#f5a623,#ff6b35,#f5a623);-webkit-background-clip:text;-webkit-text-fill-color:transparent;background-size:200%}` +
    `.sub{font-size:32px;color:rgba(255,255,255,0.6)}` +
    `</style></head><body>` + tplLogo +
    `<div class="c"><div class="icon">🪔</div>` +
    `<div class="title">Happy Diwali!</div>` +
    `<div class="sub">Wishing you light, joy and prosperity — Team AppHelix</div>` +
    `</div></body></html>`;

  if (name === 'alert') return base +
    `body{background:#0f0000;display:flex;align-items:center;justify-content:center}` +
    `.bar{position:absolute;top:0;left:0;right:0;height:8px;background:linear-gradient(90deg,#ef4444,#ff6b6b,#ef4444);animation:pulse 1.5s ease-in-out infinite}` +
    `@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.5}}` +
    `.c{text-align:center;z-index:2;position:relative;display:flex;flex-direction:column;align-items:center;gap:24px;max-width:1200px;padding:0 80px}` +
    `.icon{font-size:80px}` +
    `.title{font-size:80px;font-weight:800;color:#ef4444;line-height:1.1}` +
    `.body{font-size:36px;color:rgba(255,255,255,0.7);line-height:1.5}` +
    `</style></head><body>` + tplLogo +
    `<div class="bar"></div>` +
    `<div class="c"><div class="icon">⚠️</div>` +
    `<div class="title">Advisory</div>` +
    `<div class="body">Please leave office early today. Weather expected to deteriorate post 6:00 PM.</div>` +
    `</div></body></html>`;

  // blank
  return base +
    `body{background:linear-gradient(135deg,#0f0c29,#302b63,#24243e);display:flex;align-items:center;justify-content:center}` +
    `</style></head><body>` + tplLogo +
    `</body></html>`;
}

// ── MAIN COMPONENT ─────────────────────────────────────────────
function StudioInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const frameRef = useRef(null);
  const msgsRef = useRef(null);
  const fileRef = useRef(null);
  const tplScrollRef = useRef(null);

  const [html, setHtml] = useState('');
  const [history, setHistory] = useState([]);
  const [snapshots, setSnapshots] = useState([]);
  const [busy, setBusy] = useState(false);
  const [inputVal, setInputVal] = useState('');
  const [messages, setMessages] = useState([]);
  const [showEmpty, setShowEmpty] = useState(true);
  const [showSugs, setShowSugs] = useState(false);
  const [activeTab, setActiveTab] = useState('preview');
  const [activeTpl, setActiveTpl] = useState('');
  const [attachImg, setAttachImg] = useState(null);
  const [attachImgName, setAttachImgName] = useState('');
  const [attachLink, setAttachLink] = useState('');
  const [theme, setTheme] = useState('dark');

  // Slide DB state
  const [slideId, setSlideId] = useState(null);
  const [slideStatus, setSlideStatus] = useState('draft');
  const [slideVersion, setSlideVersion] = useState(1);
  const [slideCreatedAt, setSlideCreatedAt] = useState(null);
  const [slideTitle, setSlideTitle] = useState('');
  const [toasts, setToasts] = useState([]);

  const supportsSrcdoc = typeof document !== 'undefined' && 'srcdoc' in document.createElement('iframe');

  // ── LOAD SLIDE FROM URL PARAM ──
  useEffect(() => {
    const id = searchParams.get('id');
    if (id) {
      fetch(`/api/slides/${id}`)
        .then(r => r.json())
        .then(slide => {
          if (slide.html) {
            setHtml(slide.html);
            setSlideId(slide._id);
            setSlideStatus(slide.status);
            setSlideVersion(slide.version || 1);
            setSlideCreatedAt(slide.createdAt);
            setSlideTitle(slide.title || '');
            showPreview(slide.html);
            setShowEmpty(false);
            setShowSugs(true);
            addMsg('ai', `✓ Loaded slide "${slide.title}". Describe changes and I'll update the preview.`);
          }
        })
        .catch(() => addMsg('ai', '⚠ Could not load slide. Starting fresh.'));
    }
  }, []);

  // ── RESIZE ──
  useEffect(() => {
    function resize() {
      const wrap = document.getElementById('preview-wrap');
      const shell = document.getElementById('preview-shell');
      const frame = frameRef.current;
      if (!wrap || !shell || !frame) return;
      const W = wrap.clientWidth - 48;
      const H = wrap.clientHeight - 48;
      const scale = Math.min(W / 1920, H / 1080);
      const w = Math.floor(1920 * scale);
      const h = Math.floor(1080 * scale);
      shell.style.width = w + 'px';
      shell.style.height = h + 'px';
      frame.style.width = '1920px';
      frame.style.height = '1080px';
      frame.style.transform = `scale(${scale})`;
      frame.style.transformOrigin = 'top left';
    }
    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  // ── THEME ──
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.setAttribute('data-theme', theme);
  }, [theme]);

  // ── SCROLL TO BOTTOM ──
  useEffect(() => {
    if (msgsRef.current) {
      msgsRef.current.scrollTop = msgsRef.current.scrollHeight;
    }
  }, [messages]);

  // ── PREVIEW ──
  function showPreview(newHtml) {
    const frame = frameRef.current;
    if (!frame) return;
    setHtml(newHtml);
    if (supportsSrcdoc) {
      frame.srcdoc = newHtml;
    } else {
      const blob = new Blob([newHtml], { type: 'text/html' });
      frame.src = URL.createObjectURL(blob);
    }
    document.getElementById('placeholder').style.display = 'none';
  }

  // ── MESSAGES ──
  function addMsg(role, text) {
    setShowEmpty(false);
    setMessages(prev => [...prev, { role, text, id: Date.now() + Math.random() }]);
  }

  function addThinkingMsg() {
    const id = Date.now() + Math.random();
    setMessages(prev => [...prev, { role: 'ai', text: '', thinking: true, id }]);
    return id;
  }

  function resolveThinkingMsg(id, text) {
    setMessages(prev => prev.map(m => m.id === id ? { ...m, thinking: false, text } : m));
  }

  // ── UNDO ──
  function pushSnapshot(currentHtml) {
    if (!currentHtml) return;
    setSnapshots(prev => {
      const next = [...prev, currentHtml];
      return next.length > 25 ? next.slice(1) : next;
    });
  }

  function undo() {
    setSnapshots(prev => {
      if (prev.length === 0) {
        addMsg('ai', 'Nothing to undo yet.');
        return prev;
      }
      const next = [...prev];
      const last = next.pop();
      setHtml(last);
      showPreview(last);
      addMsg('ai', '↶ Reverted to previous version.');
      return next;
    });
  }

  // ── TEMPLATE CHIPS ──
  function loadTpl(name) {
    const tplHtml = buildTpl(name);
    pushSnapshot(html);
    setHtml(tplHtml);
    setActiveTpl(name);
    setHistory([]);
    showPreview(tplHtml);
    setShowEmpty(false);
    setShowSugs(true);
    const labels = { birthday: 'Birthday', anniversary: 'Anniversary', milestone: 'Milestone', technews: 'Tech News', market: 'Market', festival: 'Festival', alert: 'Alert', blank: 'Blank' };
    addMsg('ai', `✓ Loaded the ${labels[name] || name} template. Describe changes — name, date, colors, layout — and I'll update the preview.`);
  }

  // ── SEND ──
  async function send() {
    const txt = inputVal.trim();
    if (!txt || busy) return;
    setInputVal('');
    setBusy(true);
    setShowSugs(true);
    addMsg('user', txt);
    const thinkId = addThinkingMsg();

    const currentHtml = html;
    const newHistory = [...history, {
      role: 'user',
      content: txt
        + (currentHtml ? `\n\n[CURRENT HTML]\n${currentHtml}` : '\n\n[No template — create a 1920x1080 signage design from scratch]')
        + (attachImg ? `\n\n[IMAGE — use as img src="${attachImg}"]` : '')
        + (attachLink ? `\n\n[REFERENCE URL: ${attachLink}]` : '')
    }];
    setHistory(newHistory);
    setAttachImg(null);
    setAttachImgName('');
    setAttachLink('');

    try {
      const res = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: txt, currentHtml, history: newHistory, imageData: attachImg, referenceUrl: attachLink })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'API error');

      const out = data.html || '';
      const isHtml = out.toLowerCase().includes('<html') || out.toLowerCase().includes('<!doctype');

      if (isHtml) {
        pushSnapshot(currentHtml);
        showPreview(out);
        resolveThinkingMsg(thinkId, '✓ Done — preview updated.');
        setHistory(prev => [...prev, { role: 'assistant', content: out }]);
        // auto-detect title from first h1/h2
        const titleMatch = out.match(/<h[12][^>]*>([^<]{3,80})<\/h[12]>/i);
        if (titleMatch && !slideTitle) setSlideTitle(titleMatch[1].trim());
      } else {
        // AI is asking a clarifying question
        resolveThinkingMsg(thinkId, out);
        setHistory(prev => [...prev, { role: 'assistant', content: out }]);
      }
    } catch (err) {
      resolveThinkingMsg(thinkId, '⚠ Error: ' + err.message);
      showToast('AI request failed: ' + err.message, 'error');
    }

    setBusy(false);
  }

  // ── IMAGE UPLOAD ──
  function onImg(e) {
    const f = e.target.files[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = ev => {
      setAttachImg(ev.target.result);
      setAttachImgName(f.name);
      addMsg('ai', '✓ Image uploaded. Tell me where to place it — e.g. "use as background" or "profile photo on the left".');
    };
    reader.readAsDataURL(f);
  }

  function addLink() {
    const u = prompt('Paste a URL to reference in the design:');
    if (!u) return;
    setAttachLink(u);
    addMsg('ai', `🔗 Link saved. Mention it in your next message and I'll include it.`);
  }

  // ── CODE VIEW ──
  function getHighlightedHtml() {
    if (!html) return '';
    let esc = html.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    esc = esc.replace(/(&lt;\/?[a-zA-Z][\w-]*)/g, '<span class="tag">$1</span>');
    esc = esc.replace(/(\s)([a-zA-Z-]+)=/g, '$1<span class="attr">$2</span>=');
    esc = esc.replace(/=(&quot;|")([^"]*?)\1/g, '=<span class="str">$1$2$1</span>');
    return esc;
  }

  // ── FULLSCREEN ──
  function openFullscreen() {
    if (!html) { alert('No design yet.'); return; }
    const w = window.open('', '_blank');
    w.document.write(html);
    w.document.close();
  }

  // ── TOASTS ──
  function showToast(msg, type = 'info') {
    const id = Date.now();
    setToasts(prev => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts(prev => prev.filter(t => t.id !== id)), 3000);
  }

  // ── SAVE / PUBLISH / ARCHIVE ──
  async function saveDraft() {
    if (!html) { showToast('Nothing to save yet', 'error'); return; }
    const title = slideTitle || 'Untitled Slide';
    const body = { title, html, status: 'draft', source: 'studio', version: slideVersion };

    try {
      let res, data;
      if (slideId) {
        res = await fetch(`/api/slides/${slideId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...body, version: slideVersion + 1 }) });
        data = await res.json();
        setSlideVersion(v => v + 1);
      } else {
        res = await fetch('/api/slides', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
        data = await res.json();
        setSlideId(data._id);
        setSlideStatus('draft');
        setSlideCreatedAt(data.createdAt);
        router.replace(`/studio?id=${data._id}`);
      }
      showToast('Draft saved ✓', 'success');
    } catch (err) {
      showToast('Save failed: ' + err.message, 'error');
    }
  }

  async function publish() {
    if (!slideId) { showToast('Save a draft first', 'error'); return; }
    try {
      await fetch(`/api/slides/${slideId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'live', publishedAt: new Date().toISOString(), html, version: slideVersion + 1 })
      });
      setSlideStatus('live');
      setSlideVersion(v => v + 1);
      showToast('Slide is now Live 🟢', 'success');
      setSlideStatus('live');
setSlideVersion(v => v + 1);
showToast('Slide is now Live 🟢', 'success');

// ← ADD THESE 5 LINES HERE
setHistory([]);
setMessages([]);
setShowEmpty(true);
setShowSugs(false);
addMsg('ai', '✓ Published! Conversation cleared — ready for a new design.');
    } catch (err) {
      showToast('Publish failed: ' + err.message, 'error');
    }
  }

  async function archive() {
    if (!slideId) { showToast('Nothing to archive', 'error'); return; }
    if (!confirm('Archive this slide? It will stop showing on the signage player.')) return;
    try {
      await fetch(`/api/slides/${slideId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: 'archived' })
      });
      setSlideStatus('archived');
      showToast('Slide archived', 'info');
    } catch (err) {
      showToast('Archive failed: ' + err.message, 'error');
    }
  }

  // ── KEYBOARD SUBMIT ──
  function onKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); }
  }

  // ── RENDER ──────────────────────────────────────────────────
  return (
    <div className="studio-app" data-theme={theme}>

      {/* TOPBAR */}
      <header className="topbar">
        <div className="logo-wrap">
          <span style={{ fontFamily: 'Syne, sans-serif', fontWeight: 800, fontSize: 16, color: 'var(--text)', letterSpacing: '-0.01em' }}>
            App<span style={{ color: '#547cff' }}>Helix</span>
          </span>
          <span className="topbar-tag" style={{ marginLeft: 12 }}>Design Studio</span>
        </div>
        <div className="topbar-right">
          <button className="btn btn-ghost" onClick={() => router.push('/dashboard')}>← Dashboard</button>
          <button className="btn-icon" onClick={undo} title="Undo">↶</button>
          <button className="btn-icon" onClick={openFullscreen} title="Fullscreen">⛶</button>
          <button className="btn-icon" onClick={() => setTheme(t => t === 'dark' ? 'light' : 'dark')} title="Toggle theme">
            {theme === 'dark' ? '☀' : '☾'}
          </button>
        </div>
      </header>

      {/* CHAT PANEL */}
      <div className="chat-panel">
        <div className="chat-top">
          <div className="chat-top-label">Templates</div>
          <div className="tpl-nav">
            <button className="tpl-scroll-btn" onClick={() => tplScrollRef.current?.scrollBy({ left: -120, behavior: 'smooth' })}>‹</button>
            <div className="tpl-scroll" ref={tplScrollRef}>
              <div className="tpl-strip">
                {['birthday','anniversary','milestone','technews','market','festival','alert','blank'].map(name => (
                  <button key={name} className={`tpl-chip${activeTpl === name ? ' active' : ''}`} onClick={() => loadTpl(name)}>
                    {{ birthday: '🎂 Birthday', anniversary: '🎉 Anniversary', milestone: '🏆 Milestone', technews: '🤖 Tech News', market: '📈 Market', festival: '🪔 Festival', alert: '⚠️ Alert', blank: '◻ Blank' }[name]}
                  </button>
                ))}
              </div>
            </div>
            <button className="tpl-scroll-btn" onClick={() => tplScrollRef.current?.scrollBy({ left: 120, behavior: 'smooth' })}>›</button>
          </div>
        </div>

        {/* MESSAGES */}
        <div className="chat-msgs" ref={msgsRef}>
          {showEmpty && (
            <div className="empty-state">
              <div className="ei">✦</div>
              <div className="et">Start designing</div>
              <div className="eb">Pick a template above, or just describe what you want — "Design a birthday slide for Nikita"</div>
            </div>
          )}
          {messages.map(m => (
            <div key={m.id} className={`msg ${m.role}`}>
              <div className="msg-who">{m.role === 'user' ? 'You' : 'AI'}</div>
              <div className={`msg-bubble${m.thinking ? ' thinking' : ''}`}>
                {m.thinking ? (
                  <>Thinking <div className="dp"><span/><span/><span/></div></>
                ) : m.text}
              </div>
            </div>
          ))}
        </div>

        {/* SUGGESTION CHIPS */}
        {showSugs && (
          <div className="sugs on">
            {['Add confetti 🎊','Darker background','Add QR code','Make text bigger','Change colors','Add animation'].map(s => (
              <button key={s} className="sug" onClick={() => { setInputVal(s); }}>{s}</button>
            ))}
          </div>
        )}

        {/* METADATA PANEL */}
        <div className="meta-panel">
          <div className="meta-row">
            <span className="meta-key">ID</span>
            <span className="meta-val">{slideId ? slideId.slice(-8) : '—'}</span>
          </div>
          <div className="meta-row">
            <span className="meta-key">Status</span>
            <span className={`status-pill status-${slideStatus}`}>{slideStatus}</span>
          </div>
          <div className="meta-row">
            <span className="meta-key">Version</span>
            <span className="meta-val">v{slideVersion}</span>
          </div>
          {slideCreatedAt && (
            <div className="meta-row">
              <span className="meta-key">Created</span>
              <span className="meta-val">{new Date(slideCreatedAt).toLocaleDateString('en-IN')}</span>
            </div>
          )}
        </div>

        {/* ACTION BUTTONS */}
        <div className="studio-actions">
          <button className="btn btn-save" onClick={saveDraft}>💾 Save Draft</button>
          <button className="btn btn-publish" onClick={publish} disabled={!slideId}>🟢 Publish</button>
          <button className="btn btn-archive" onClick={archive} disabled={!slideId}>Archive</button>
        </div>

        {/* INPUT */}
        <div className="chat-input-wrap">
          <div className="attach-row">
            <button className="abtn" onClick={() => fileRef.current?.click()}>📎 Image</button>
            <button className="abtn" onClick={addLink}>🔗 Link</button>
            <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={onImg} />
            {attachImgName && <span className="atag">🖼 {attachImgName} <span style={{cursor:'pointer'}} onClick={()=>{setAttachImg(null);setAttachImgName('');}}>×</span></span>}
            {attachLink && <span className="atag">🔗 {attachLink.slice(0,30)}… <span style={{cursor:'pointer'}} onClick={()=>setAttachLink('')}>×</span></span>}
          </div>
          <div className="input-row">
            <textarea
              className="chat-input"
              placeholder='Try "Design a birthday slide for Priya" or "Add confetti"…'
              value={inputVal}
              onChange={e => setInputVal(e.target.value)}
              onKeyDown={onKeyDown}
              rows={1}
            />
            <button className="send-btn" onClick={send} disabled={busy || !inputVal.trim()}>
              {busy ? '…' : '↑'}
            </button>
          </div>
        </div>
      </div>

      {/* PREVIEW PANEL */}
      <div className="preview-panel">
        <div className="preview-top">
          <div className="prev-label">
            <div className="live-dot" />
            Live Preview
            <span className="size-tag">1920 × 1080</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center' }}>
            <div className="prev-tabs">
              <button className={`prev-tab${activeTab === 'preview' ? ' active' : ''}`} onClick={() => setActiveTab('preview')}>Preview</button>
              <button className={`prev-tab${activeTab === 'code' ? ' active' : ''}`} onClick={() => setActiveTab('code')}>Code</button>
            </div>
            <div className="prev-actions" style={{ marginLeft: 8 }}>
              <button className="btn-icon" onClick={openFullscreen} title="Open fullscreen">⛶</button>
              <button className="btn-icon" onClick={() => { const b = new Blob([html],{type:'text/html'}); const a=document.createElement('a'); a.href=URL.createObjectURL(b); a.download='apphelix-slide.html'; a.click(); }} title="Download HTML">⬇</button>
            </div>
          </div>
        </div>

        <div id="preview-wrap" className={`preview-wrap${activeTab === 'code' ? ' off' : ''}`}>
          <div id="preview-shell" className="preview-shell">
            <iframe ref={frameRef} id="pframe" sandbox="allow-scripts allow-same-origin" />
            <div className="preview-placeholder" id="placeholder">
              <div className="pi">📺</div>
              <div className="pl">Preview</div>
              <div className="ph">Pick a template or start chatting to see your design here</div>
            </div>
          </div>
        </div>

        {activeTab === 'code' && (
          <div className="code-view on" dangerouslySetInnerHTML={{ __html: getHighlightedHtml() }} />
        )}
      </div>

      {/* TOASTS */}
      <div className="toast-wrap">
        {toasts.map(t => (
          <div key={t.id} className={`toast toast-${t.type}`}>{t.msg}</div>
        ))}
      </div>
    </div>
  );
}

// Wrap in Suspense for useSearchParams
export default function StudioPage() {
  return (
    <Suspense fallback={<div style={{color:'white',padding:20}}>Loading studio…</div>}>
      <StudioInner />
    </Suspense>
  );
}