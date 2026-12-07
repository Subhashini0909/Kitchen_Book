(() => {
  'use strict';

  const KEY = 'kitchen.v1';
  const SEED = [
    { id: 's1', name: 'Egg Fried Rice', ing: [['rice', '2 cups cooked'], ['egg', '2'], ['onion', '1 small, chopped'], ['soy sauce', '1 tbsp'], ['oil', '1 tbsp'], ['salt', '½ tsp']], steps: 'Heat oil in a pan.\nSauté onion for 2 minutes.\nPush aside, scramble the eggs.\nAdd rice, soy sauce and salt; toss 3 minutes.', link: '', notes: 'Day-old rice works best.' },
    { id: 's2', name: 'Tomato Omelette', ing: [['egg', '3'], ['tomato', '1 medium, chopped'], ['onion', '½, chopped'], ['salt', 'a pinch'], ['oil', '1 tsp']], steps: 'Beat eggs with salt.\nFry onion and tomato 2 minutes.\nPour eggs over; cook on low until set.\nFold and serve.', link: '', notes: '' },
    { id: 's3', name: 'Simple Tomato Pasta', ing: [['pasta', '200 g'], ['tomato', '3 large, chopped'], ['garlic', '3 cloves'], ['olive oil', '2 tbsp'], ['salt', '1 tsp'], ['chilli flakes', '½ tsp']], steps: 'Boil pasta in salted water 9–10 minutes.\nSauté garlic in oil 30 seconds.\nAdd tomato, salt, chilli; cook 8 minutes.\nToss pasta in the sauce.', link: '', notes: '' },
    { id: 's4', name: 'Dal Tadka', ing: [['toor dal', '1 cup'], ['turmeric', '½ tsp'], ['salt', '1 tsp'], ['onion', '1, chopped'], ['tomato', '1, chopped'], ['garlic', '4 cloves'], ['cumin seeds', '1 tsp'], ['ghee', '1 tbsp']], steps: 'Pressure cook dal with turmeric, salt, 3 cups water for 4 whistles.\nHeat ghee; add cumin and garlic.\nAdd onion and tomato; cook until soft.\nMix into dal; simmer 5 minutes.', link: '', notes: '' },
  ];

  /* ---------- helpers ---------- */
  const $ = (s, r = document) => r.querySelector(s);
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const norm = (s) => s.toLowerCase().trim().replace(/\s+/g, ' ');
  const has = (p, n) => { n = norm(n); return p.some((x) => n.includes(x) || x.includes(n)); };
  const safeUrl = (u) => {
    u = (u || '').trim(); if (!u) return '';
    if (!/^https?:\/\//i.test(u)) u = 'https://' + u;
    return /^https?:\/\/[^\s/]+\.[^\s]{2,}/i.test(u) ? u : '';
  };
  const parseIng = (t) => t.split('\n').map((l) => l.trim()).filter(Boolean).map((l) => {
    const m = l.split(/\s+[-–:]\s+|:/);
    return [m[0].trim().slice(0, 60), m.slice(1).join(' - ').trim().slice(0, 60)];
  }).filter((i) => i[0]);

  const str = (v, n) => (typeof v === 'string' ? v.slice(0, n) : '');
  function cleanRecipe(r) {
    if (!r || typeof r !== 'object') return null;
    const ing = Array.isArray(r.ing)
      ? r.ing.map((i) => (Array.isArray(i) ? [str(i[0], 60).trim(), str(i[1], 60).trim()] : null)).filter((i) => i && i[0])
      : [];
    const name = str(r.name, 80).trim();
    if (!name || !ing.length) return null;
    return {
      id: str(r.id, 40) || 'r' + Math.random().toString(36).slice(2, 9),
      name, ing, steps: str(r.steps, 4000), link: safeUrl(str(r.link, 200)), notes: str(r.notes, 4000),
    };
  }
  function cleanData(p) {
    const seen = new Set();
    const recipes = (Array.isArray(p.recipes) ? p.recipes : []).map(cleanRecipe).filter((r) => {
      if (!r || seen.has(r.id)) return false; seen.add(r.id); return true;
    });
    const pantry = Array.isArray(p.pantry) ? [...new Set(p.pantry.filter((x) => typeof x === 'string').map((x) => norm(x.slice(0, 40))).filter(Boolean))] : [];
    return { recipes, pantry };
  }

  /* ---------- storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.recipes)) return cleanData(p); }
    } catch (e) { /* fall through to seed */ }
    return { recipes: SEED.map((r) => ({ ...r })), pantry: [] };
  }
  function commit(d) {
    state.data = d;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { toast('Could not save: storage is full or blocked'); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
  }

  /* ---------- state ---------- */
  const state = { data: load(), tab: 'find', open: null, editId: null, q: '', draft: null };
  const view = $('#view');

  const draftFrom = (r) => ({
    name: r ? r.name : '',
    ing: r ? r.ing.map((i) => i[0] + (i[1] ? ' - ' + i[1] : '')).join('\n') : '',
    steps: r ? r.steps : '', link: r ? r.link : '', notes: r ? r.notes : '',
  });

  /* ---------- navigation (supports the Android/browser back button) ---------- */
  function showDetail(id) {
    state.open = id; history.pushState({ open: id }, ''); view.scrollTop = 0; render();
  }
  function clearOpen() {
    state.open = null;
    if (history.state && history.state.open) history.replaceState({}, '');
  }
  function closeDetail() {
    if (history.state && history.state.open) history.back();
    else { state.open = null; render(); }
  }
  window.addEventListener('popstate', (e) => {
    state.open = (e.state && e.state.open) || null; view.scrollTop = 0; render();
  });
  function go(t) {
    state.tab = t; clearOpen();
    if (t !== 'add') { state.editId = null; state.draft = null; }
    else if (!state.draft) state.draft = draftFrom(null);
    view.scrollTop = 0; render();
  }

  /* ---------- views ---------- */
  function findView() {
    const { recipes, pantry } = state.data;
    const res = recipes
      .map((r) => ({ r, miss: r.ing.filter((i) => !has(pantry, i[0])) }))
      .filter((x) => x.miss.length < x.r.ing.length)
      .sort((a, b) => (b.r.ing.length - b.miss.length) / b.r.ing.length - (a.r.ing.length - a.miss.length) / a.r.ing.length);
    const dishes = res.map(({ r, miss }) => {
      const n = r.ing.length - miss.length;
      const ticks = r.ing.map((i) => `<i class="tk${has(pantry, i[0]) ? ' on' : ''}"></i>`).join('');
      return `<div class="dish tap${miss.length ? '' : ' done'}" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">
        <div>
          <div class="dishT">${esc(r.name)}</div>
          <div class="ticks" aria-hidden="true">${ticks}</div>
          <div class="dishS ${miss.length ? 'bad' : 'ok'}">${miss.length ? 'Missing: ' + esc(miss.map((m) => m[0]).join(', ')) : 'You have everything'}</div>
        </div>
        <div class="dishN">${n}<small>/${r.ing.length}</small><span class="sr"> ingredients on hand</span></div>
      </div>`;
    }).join('');
    const body = !pantry.length
      ? '<p class="empty">Add a few ingredients and the dishes you can make will appear here, best match first.</p>'
      : res.length
        ? `<h2 class="sec">${res.length} ${res.length === 1 ? 'dish' : 'dishes'} within reach</h2>${dishes}`
        : '<p class="empty">Nothing in your collection uses those yet. Try another ingredient, or add a new recipe.</p>';
    return `
      <div class="hero">
        <h1>What shall we cook tonight?</h1>
        <p class="lede">Tell me what is in your kitchen.</p>
      </div>
      <div class="row">
        <input id="pantryInp" placeholder="egg, tomato, rice…" maxlength="80" autocapitalize="none" autocomplete="off" autocorrect="off" enterkeyhint="done" aria-label="Ingredients you have">
        <button class="btn" data-act="addPantry">Add</button>
      </div>
      <div class="chips">${pantry.map((p) => `<button class="chip" data-act="rmPantry" data-v="${esc(p)}" aria-label="Remove ${esc(p)}">${esc(p)}</button>`).join('')}</div>
      ${body}`;
  }

  function listHtml() {
    const q = norm(state.q);
    const f = state.data.recipes.filter((r) => !q || norm(r.name).includes(q) || r.ing.some((i) => norm(i[0]).includes(q)));
    if (!f.length) return '<p class="empty">Nothing found.</p>';
    return f.map((r) => `<div class="dish tap" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">
      <div>
        <div class="dishT">${esc(r.name)}</div>
        <div class="dishS mu">${r.ing.length} ingredients${r.link ? '&nbsp;&nbsp;<span class="tag">Reel saved</span>' : ''}</div>
      </div>
    </div>`).join('');
  }
  const bookView = () => `
    <h1>The Collection</h1>
    <input class="search" id="q" placeholder="Search dish or ingredient" maxlength="40" value="${esc(state.q)}" autocomplete="off" aria-label="Search recipes">
    <div id="list">${listHtml()}</div>
    <div id="appbox"></div>`;

  function detailView(r) {
    const url = safeUrl(r.link);
    const pantry = state.data.pantry;
    const steps = r.steps.split('\n').filter((x) => x.trim());
    return `
      <button class="back" data-act="back">Back</button>
      <h1>${esc(r.name)}</h1>
      ${url ? `<a class="btn solo" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Open saved reel</a>` : ''}
      <h2 class="sec">Ingredients</h2>
      <div class="menu mk">
        ${r.ing.map((i) => `<div class="ing${has(pantry, i[0]) ? ' have' : ''}"><span class="in">${esc(i[0])}</span><span class="lead"></span>${i[1] ? `<span class="am">${esc(i[1])}</span>` : ''}</div>`).join('')}
      </div>
      ${steps.length ? `<h2 class="sec">Method</h2><ol class="steps">${steps.map((x, k) => `<li class="step"><span class="n">${k + 1}</span><p>${esc(x)}</p></li>`).join('')}</ol>` : ''}
      ${r.notes ? `<h2 class="sec">Notes</h2><div class="notes">${esc(r.notes)}</div>` : ''}
      <div class="row even">
        <button class="btn ghost" data-act="edit" data-v="${esc(r.id)}">Edit</button>
        <button class="btn danger" data-act="delete" data-v="${esc(r.id)}">Delete</button>
      </div>`;
  }

  function formView() {
    const d = state.draft;
    const fld = (label, k, ph, multi, attrs = '') =>
      `<label class="label" for="f-${k}">${esc(label)}</label>` +
      (multi
        ? `<textarea id="f-${k}" data-k="${k}" maxlength="4000" placeholder="${esc(ph)}">${esc(d[k])}</textarea>`
        : `<input id="f-${k}" data-k="${k}" maxlength="200" placeholder="${esc(ph)}" value="${esc(d[k])}" ${attrs}>`);
    return `
      <h1>${state.editId ? 'Edit recipe' : 'New recipe'}</h1>
      <p class="lede">Saw a reel? Save its link to find it again.</p>
      ${fld('Dish name', 'name', 'Paneer butter masala', false)}
      ${fld('Ingredients (name - amount, one per line)', 'ing', 'onion - 2 medium\nsalt - 1 tsp', true)}
      ${fld('Method (one step per line)', 'steps', 'Heat oil\nAdd onion…', true)}
      ${fld('Reel / social link', 'link', 'https://instagram.com/reel/…', false, 'inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false"')}
      ${fld('Notes', 'notes', 'Tips, spice level…', true)}
      <div id="err" class="err" role="alert"></div>
      <div class="row even"><button class="btn" data-act="save">Save recipe</button></div>`;
  }

  /* ---------- render ---------- */
  let renders = 0;
  function render() {
    if (renders++ > 0) $('#app').classList.remove('boot');
    let r = state.open && state.data.recipes.find((x) => x.id === state.open);
    if (state.open && !r) { clearOpen(); r = null; }
    if (state.tab === 'add' && !state.draft) state.draft = draftFrom(state.editId ? state.data.recipes.find((x) => x.id === state.editId) : null);
    view.innerHTML = r ? detailView(r) : state.tab === 'find' ? findView() : state.tab === 'book' ? bookView() : formView();
    view.querySelectorAll('.fill').forEach((el) => { el.style.width = el.dataset.w + '%'; });
    document.querySelectorAll('#nav .navI').forEach((b) => b.classList.toggle('on', b.dataset.v === state.tab && !r));
    if (!r && state.tab === 'book') updateAppBox();
  }

  /* ---------- actions ---------- */
  function addPantry() {
    const inp = $('#pantryInp'); if (!inp) return;
    const items = inp.value.split(',').map(norm).filter(Boolean);
    const pantry = [...state.data.pantry];
    items.forEach((v) => { if (!pantry.includes(v)) pantry.push(v.slice(0, 40)); });
    if (pantry.length !== state.data.pantry.length) commit({ ...state.data, pantry });
    render();
    const again = $('#pantryInp'); if (again) again.focus();
  }

  function save() {
    const d = state.draft, err = $('#err');
    const fail = (m) => { err.textContent = m; err.scrollIntoView({ block: 'nearest' }); };
    const ing = parseIng(d.ing);
    if (!d.name.trim()) return fail('Please add a dish name.');
    if (!ing.length) return fail('Add at least one ingredient.');
    if (d.link.trim() && !safeUrl(d.link)) return fail('That link does not look valid.');
    const rec = {
      id: state.editId || 'r' + Date.now().toString(36),
      name: d.name.trim().slice(0, 80), ing, steps: d.steps.trim(), link: safeUrl(d.link), notes: d.notes.trim(),
    };
    commit({
      ...state.data,
      recipes: state.editId ? state.data.recipes.map((x) => (x.id === state.editId ? rec : x)) : [rec, ...state.data.recipes],
    });
    state.editId = null; state.draft = null;
    toast('Recipe saved');
    showDetail(rec.id);
  }

  function removeRecipe(id) {
    const r = state.data.recipes.find((x) => x.id === id); if (!r) return;
    if (!confirm('Delete recipe?\n' + r.name)) return;
    commit({ ...state.data, recipes: state.data.recipes.filter((x) => x.id !== id) });
    clearOpen(); state.tab = 'book'; view.scrollTop = 0; render();
  }

  /* ---------- install + backup ---------- */
  let deferredPrompt = null;
  const standalone = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  const isIOS = () => /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

  function updateAppBox() {
    const b = $('#appbox'); if (!b) return;
    let install = '';
    if (!standalone()) {
      if (deferredPrompt) install = `<p class="mu small">Add Kitchen Notebook to your home screen and use it like an app, even offline.</p><button class="btn ghost" data-act="install">Install app</button>`;
      else if (isIOS()) install = `<p class="mu small">To install on iPhone or iPad: tap the Share button in Safari, then choose <b>Add to Home Screen</b>.</p>`;
      else install = `<p class="mu small">To install: open your browser menu and choose <b>Install app</b> or <b>Add to Home screen</b>.</p>`;
    }
    b.innerHTML = `${install ? `<h2 class="sec">Install</h2>${install}` : ''}
      <h2 class="sec">Backup</h2>
      <p class="mu small">Your recipes are stored only on this device. Export a copy now and then, or to move to a new phone.</p>
      <div class="row even" style="margin-top:20px"><button class="btn ghost" data-act="export">Export</button><button class="btn ghost" data-act="import">Import</button></div>`;
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; updateAppBox(); });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; updateAppBox(); toast('Installed'); });

  function exportData() {
    const blob = new Blob([JSON.stringify({ app: 'kitchen-notebook', version: 1, ...state.data }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'kitchen-notebook-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Backup downloaded');
  }
  async function importData(file) {
    try {
      if (file.size > 2 * 1024 * 1024) throw new Error('too big');
      const p = JSON.parse(await file.text());
      if (!p || !Array.isArray(p.recipes)) throw new Error('bad shape');
      const d = cleanData(p);
      if (!confirm(`Replace your current recipes and pantry with this backup (${d.recipes.length} recipes)?`)) return;
      commit(d); render(); toast('Backup restored');
    } catch (e) { alert('That file is not a valid Kitchen Notebook backup.'); }
  }

  /* ---------- toast ---------- */
  let tt;
  function toast(m) {
    const t = $('#toast'); t.textContent = m; t.classList.add('show');
    clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 2200);
  }

  /* ---------- events (delegated) ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-act]'); if (!el) return;
    const v = el.dataset.v;
    switch (el.dataset.act) {
      case 'tab': go(v); break;
      case 'addPantry': addPantry(); break;
      case 'rmPantry': commit({ ...state.data, pantry: state.data.pantry.filter((x) => x !== v) }); render(); break;
      case 'open': showDetail(v); break;
      case 'back': closeDetail(); break;
      case 'edit': state.editId = v; clearOpen(); state.tab = 'add'; state.draft = draftFrom(state.data.recipes.find((x) => x.id === v)); view.scrollTop = 0; render(); break;
      case 'delete': removeRecipe(v); break;
      case 'save': save(); break;
      case 'install':
        if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; updateAppBox(); }); }
        break;
      case 'export': exportData(); break;
      case 'import': $('#importFile').click(); break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'pantryInp') { e.preventDefault(); addPantry(); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'q') { state.q = t.value; $('#list').innerHTML = listHtml(); }
    else if (t.dataset && t.dataset.k && state.draft) state.draft[t.dataset.k] = t.value;
  });
  $('#importFile').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = ''; if (f) importData(f);
  });

  /* ---------- boot ---------- */
  history.replaceState({}, '');
  $('#app').classList.add('boot');
  render();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();