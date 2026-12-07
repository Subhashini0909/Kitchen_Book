(() => {
  'use strict';

  const KEY = 'kitchen.v1';
  const SEED = [
    { id: 's1', name: 'Egg Fried Rice', cats: ['rice', 'nonveg'], ing: [['rice', '2 cups cooked'], ['egg', '2'], ['onion', '1 small, chopped'], ['soy sauce', '1 tbsp'], ['oil', '1 tbsp'], ['salt', '½ tsp']], steps: 'Heat oil in a pan.\nSauté onion for 2 minutes.\nPush aside, scramble the eggs.\nAdd rice, soy sauce and salt; toss 3 minutes.', link: '', notes: 'Day-old rice works best.' },
    { id: 's2', name: 'Tomato Omelette', cats: ['breakfast', 'nonveg'], ing: [['egg', '3'], ['tomato', '1 medium, chopped'], ['onion', '½, chopped'], ['salt', 'a pinch'], ['oil', '1 tsp']], steps: 'Beat eggs with salt.\nFry onion and tomato 2 minutes.\nPour eggs over; cook on low until set.\nFold and serve.', link: '', notes: '' },
    { id: 's3', name: 'Simple Tomato Pasta', cats: ['noodles'], ing: [['pasta', '200 g'], ['tomato', '3 large, chopped'], ['garlic', '3 cloves'], ['olive oil', '2 tbsp'], ['salt', '1 tsp'], ['chilli flakes', '½ tsp']], steps: 'Boil pasta in salted water 9–10 minutes.\nSauté garlic in oil 30 seconds.\nAdd tomato, salt, chilli; cook 8 minutes.\nToss pasta in the sauce.', link: '', notes: '' },
    { id: 's4', name: 'Dal Tadka', cats: ['dal'], ing: [['toor dal', '1 cup'], ['turmeric', '½ tsp'], ['salt', '1 tsp'], ['onion', '1, chopped'], ['tomato', '1, chopped'], ['garlic', '4 cloves'], ['cumin seeds', '1 tsp'], ['ghee', '1 tbsp']], steps: 'Pressure cook dal with turmeric, salt, 3 cups water for 4 whistles.\nHeat ghee; add cumin and garlic.\nAdd onion and tomato; cook until soft.\nMix into dal; simmer 5 minutes.', link: '', notes: '' },
  ];

  /* ---------- recipe categories ---------- */
  const CATS = [
    { id: 'breakfast', label: 'Breakfast' },
    { id: 'tiffin', label: 'Dosa, Idli & Tiffin' },
    { id: 'rice', label: 'Rice' },
    { id: 'curry', label: 'Curry & Gravy' },
    { id: 'dal', label: 'Dal & Soup' },
    { id: 'nonveg', label: 'Egg & Non-veg' },
    { id: 'noodles', label: 'Pasta & Noodles' },
    { id: 'salad', label: 'Salad' },
    { id: 'diet', label: 'Diet food' },
    { id: 'snack', label: 'Snack' },
    { id: 'chutney', label: 'Chutney & Dips' },
    { id: 'airfryer', label: 'Air Fryer' },
    { id: 'oven', label: 'Oven' },
    { id: 'baking', label: 'Baking' },
    { id: 'sweet', label: 'Sweet' },
    { id: 'drinks', label: 'Drinks & Juices' },
  ];
  const catLabel = (id) => (CATS.find((c) => c.id === id) || {}).label || '';
  // Best-guess categories for recipes saved before categories existed (you can change them any time with Edit).
  const GUESS = [
    ['rice', /rice|biryani|pulao|pulav|pongal/],
    ['tiffin', /dosa|idli|uttapam|upma|appam|puttu|paniyaram|idiyappam/],
    ['curry', /curry|masala|kurma|korma|gravy|kulambu|kuzhambu|paneer/],
    ['dal', /\bdal\b|sambar|rasam|soup/],
    ['nonveg', /egg|omelette|chicken|fish|mutton|prawn|keema/],
    ['noodles', /pasta|noodle|macaroni|spaghetti/],
    ['salad', /salad/],
    ['chutney', /chutney|thogayal|thuvaiyal|dip\b/],
    ['snack', /vada|bajji|pakoda|pakora|cutlet|samosa|sundal|chaat|fries|popcorn|tikki/],
    ['airfryer', /air ?fr/],
    ['oven', /\boven\b|baked|roast|grill/],
    ['baking', /cake|cookie|brownie|muffin|bread|bun\b|pizza|pie\b/],
    ['sweet', /halwa|kheer|payasam|laddu|ladoo|sweet|pudding|gulab|jamun|burfi|barfi|kesari|ice ?cream/],
    ['drinks', /juice|smoothie|shake|lassi|tea\b|coffee|milk/],
    ['breakfast', /breakfast|omelette|toast|oats/],
  ];
  const guessCats = (name) => { const n = norm(name); return GUESS.filter((g) => g[1].test(n)).map((g) => g[0]).slice(0, 3); };

  /* ---------- meal plan options ---------- */
  const RANGES = [
    { id: '3d', label: '3 days', n: 3 },
    { id: '7d', label: '1 week', n: 7 },
    { id: 'wk', label: 'Weekdays', names: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'] },
    { id: 'we', label: 'Weekend', names: ['Saturday', 'Sunday'] },
    { id: '30d', label: '30 days', n: 30 },
  ];
  const SLOTS = [{ id: 'b', label: 'Breakfast' }, { id: 'l', label: 'Lunch' }, { id: 'd', label: 'Dinner' }];
  const rangeOf = (id) => RANGES.find((x) => x.id === id) || RANGES[1];
  const rangeDays = (r) => (r.names ? r.names.length : r.n);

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
    const cats = Array.isArray(r.cats)
      ? CATS.map((c) => c.id).filter((id) => r.cats.includes(id))
      : guessCats(name);
    return {
      id: str(r.id, 40) || 'r' + Math.random().toString(36).slice(2, 9),
      name, cats, ing, steps: str(r.steps, 4000), link: safeUrl(str(r.link, 200)), notes: str(r.notes, 4000),
    };
  }
  function cleanPlan(p) {
    const o = (p && p.opts) || {};
    const slotIds = SLOTS.map((s) => s.id);
    const range = RANGES.some((x) => x.id === o.range) ? o.range : '7d';
    let slots = Array.isArray(o.slots) ? slotIds.filter((id) => o.slots.includes(id)) : [];
    if (!slots.length) slots = ['d'];
    const opts = { range, slots, pantry: o.pantry !== false };
    let result = null;
    const r = p && p.result;
    if (r && RANGES.some((x) => x.id === r.range) && Array.isArray(r.days) && Array.isArray(r.slots) && typeof r.start === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.start)) {
      const rs = slotIds.filter((id) => r.slots.includes(id));
      const n = rangeDays(rangeOf(r.range));
      const days = r.days.slice(0, n).map((d) => (Array.isArray(d) ? rs.map((_, k) => str(d[k], 40)) : null));
      if (rs.length && days.length === n && days.every(Boolean)) result = { range: r.range, slots: rs, start: r.start, days };
    }
    return { opts, result };
  }
  function cleanData(p) {
    const seen = new Set();
    const recipes = (Array.isArray(p.recipes) ? p.recipes : []).map(cleanRecipe).filter((r) => {
      if (!r || seen.has(r.id)) return false; seen.add(r.id); return true;
    });
    const pantry = Array.isArray(p.pantry) ? [...new Set(p.pantry.filter((x) => typeof x === 'string').map((x) => norm(x.slice(0, 40))).filter(Boolean))] : [];
    return { recipes, pantry, plan: cleanPlan(p.plan) };
  }

  /* ---------- storage ---------- */
  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) { const p = JSON.parse(raw); if (p && Array.isArray(p.recipes)) return cleanData(p); }
    } catch (e) { /* fall through to seed */ }
    return { recipes: SEED.map((r) => ({ ...r })), pantry: [], plan: cleanPlan(null) };
  }
  function commit(d) {
    state.data = d;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { toast('Could not save: storage is full or blocked'); }
    if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
    syncChanged();
  }

  /* ---------- state ---------- */
  const state = { data: load(), tab: 'find', open: null, editId: null, q: '', cat: 'all', draft: null };
  const view = $('#view');

  const draftFrom = (r) => ({
    name: r ? r.name : '',
    cats: r ? r.cats.slice() : [],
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

  const matchCat = (r, c) => c === 'all' || (c === 'none' ? !r.cats.length : r.cats.includes(c));
  const ctags = (r) => (r.cats.length ? `<div class="ctags">${r.cats.map((c) => `<span class="ctag">${esc(catLabel(c))}</span>`).join('')}</div>` : '');
  function listHtml() {
    const q = norm(state.q);
    const f = state.data.recipes.filter((r) => matchCat(r, state.cat) && (!q || norm(r.name).includes(q) || r.ing.some((i) => norm(i[0]).includes(q))));
    if (!f.length) return '<p class="empty">Nothing found.</p>';
    return f.map((r) => `<div class="dish tap" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">
      <div>
        <div class="dishT">${esc(r.name)}</div>
        <div class="dishS mu">${r.ing.length} ingredients${r.link ? '&nbsp;&nbsp;<span class="tag">Reel saved</span>' : ''}</div>
        ${ctags(r)}
      </div>
    </div>`).join('');
  }
  function bookView() {
    const recipes = state.data.recipes, counts = {};
    let none = 0;
    recipes.forEach((r) => { if (!r.cats.length) none++; r.cats.forEach((c) => { counts[c] = (counts[c] || 0) + 1; }); });
    if (state.cat !== 'all' && !(state.cat === 'none' ? none : counts[state.cat])) state.cat = 'all';
    const tile = (id, label, n) => `<button class="cat${state.cat === id ? ' on' : ''}" data-act="cat" data-v="${id}" aria-pressed="${state.cat === id}"><b>${esc(label)}</b><small>${n}</small></button>`;
    const tiles = [tile('all', 'All recipes', recipes.length)]
      .concat(CATS.filter((c) => counts[c.id]).map((c) => tile(c.id, c.label, counts[c.id])))
      .concat(none ? [tile('none', 'Uncategorised', none)] : []).join('');
    const title = state.cat === 'all' ? '' : `<h2 class="sec" id="catTitle">${esc(state.cat === 'none' ? 'Uncategorised' : catLabel(state.cat))}</h2>`;
    return `
    <h1>The Collection</h1>
    <h2 class="sec first">Collections</h2>
    <div class="cats">${tiles}</div>
    <input class="search" id="q" placeholder="Search dish or ingredient" maxlength="40" value="${esc(state.q)}" autocomplete="off" aria-label="Search recipes">
    ${title}
    <div id="list">${listHtml()}</div>`;
  }

  function detailView(r) {
    const url = safeUrl(r.link);
    const pantry = state.data.pantry;
    const steps = r.steps.split('\n').filter((x) => x.trim());
    return `
      <button class="back" data-act="back">Back</button>
      <h1>${esc(r.name)}</h1>
      ${ctags(r)}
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
      <span class="label" id="catLbl">Collections (pick one or more)</span>
      <div class="opts" role="group" aria-labelledby="catLbl">${CATS.map((c) => `<button type="button" class="opt${d.cats.includes(c.id) ? ' on' : ''}" data-act="toggleCat" data-v="${c.id}" aria-pressed="${d.cats.includes(c.id)}">${esc(c.label)}</button>`).join('')}</div>
      ${fld('Ingredients (name - amount, one per line)', 'ing', 'onion - 2 medium\nsalt - 1 tsp', true)}
      ${fld('Method (one step per line)', 'steps', 'Heat oil\nAdd onion…', true)}
      ${fld('Reel / social link', 'link', 'https://instagram.com/reel/…', false, 'inputmode="url" autocapitalize="none" autocorrect="off" spellcheck="false"')}
      ${fld('Notes', 'notes', 'Tips, spice level…', true)}
      <div id="err" class="err" role="alert"></div>
      <div class="row even"><button class="btn" data-act="save">Save recipe</button></div>`;
  }

  /* ---------- meal plan ---------- */
  const pantryScore = (r, pantry) => r.ing.filter((i) => has(pantry, i[0])).length / r.ing.length;
  // Random order of recipes; when favouring the pantry, recipes you can mostly cook tend to come first.
  function pickOrder(recipes, pantry, favour) {
    return recipes
      .map((r) => ({ r, k: Math.random() ** (1 / (favour ? 0.15 + pantryScore(r, pantry) : 1)) }))
      .sort((x, y) => y.k - x.k)
      .map((x) => x.r);
  }
  function buildPlan(opts) {
    const { recipes, pantry } = state.data;
    const n = rangeDays(rangeOf(opts.range)), per = opts.slots.length;
    const days = []; let queue = [], prev = null;
    for (let d = 0; d < n; d++) {
      const day = [];
      for (let s = 0; s < per; s++) {
        const strict = (r) => !day.includes(r.id) && r.id !== prev;
        let k = queue.findIndex(strict);
        if (k < 0) { queue = queue.concat(pickOrder(recipes, pantry, opts.pantry)); k = queue.findIndex(strict); }
        if (k < 0) k = queue.findIndex((r) => !day.includes(r.id));
        if (k < 0) k = 0;
        const [pick] = queue.splice(k, 1);
        day.push(pick.id); prev = pick.id;
      }
      days.push(day);
    }
    const t = new Date(), p2 = (x) => String(x).padStart(2, '0');
    return { range: opts.range, slots: opts.slots.slice(), start: `${t.getFullYear()}-${p2(t.getMonth() + 1)}-${p2(t.getDate())}`, days };
  }
  function dayLabel(res, i) {
    const r = rangeOf(res.range);
    if (r.names) return r.names[i];
    const [y, m, d] = res.start.split('-').map(Number);
    return new Date(y, m - 1, d + i).toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' });
  }
  function shopList(res) {
    const { recipes, pantry } = state.data, map = new Map();
    res.days.flat().forEach((id) => {
      const r = recipes.find((x) => x.id === id); if (!r) return;
      r.ing.forEach((i) => { if (!has(pantry, i[0])) { const k = norm(i[0]); map.set(k, (map.get(k) || 0) + 1); } });
    });
    return [...map].sort((x, y) => x[0].localeCompare(y[0]));
  }

  function planView() {
    const { recipes, pantry, plan } = state.data;
    const o = plan.opts, res = plan.result;
    const opt = (act, v, label, on) => `<button class="opt${on ? ' on' : ''}" data-act="${act}" data-v="${v}" aria-pressed="${on}">${esc(label)}</button>`;
    const setup = `
      <h1>Meal plan</h1>
      <p class="lede">Choose how long to plan for and which meals. Dishes are picked from your collection.</p>
      <h2 class="sec">How long?</h2>
      <div class="opts">${RANGES.map((x) => opt('planRange', x.id, x.label, o.range === x.id)).join('')}</div>
      <h2 class="sec">Meals each day</h2>
      <div class="opts">${SLOTS.map((x) => opt('planSlot', x.id, x.label, o.slots.includes(x.id))).join('')}</div>
      <h2 class="sec">Preference</h2>
      <div class="opts">${opt('planPantry', '', 'Favour what I have', o.pantry)}</div>
      <p class="mu small mt16">${pantry.length ? 'Dishes that use more of your ingredients are picked more often.' : 'Add ingredients on the Tonight tab to use this.'}</p>
      ${recipes.length
        ? `${recipes.length < 7 ? '<p class="mu small">Some dishes will repeat. Add more recipes for more variety.</p>' : ''}<div class="row even"><button class="btn" data-act="planMake">${res ? 'Create new plan' : 'Create plan'}</button></div>`
        : '<p class="empty">Add a recipe first, then come back to plan your meals.</p>'}`;
    if (!res) return `<div class="plan">${setup}</div>`;

    const per = res.slots.length;
    const slotName = (id) => (SLOTS.find((s) => s.id === id) || {}).label || '';
    const days = res.days.map((d, i) => `
      <div class="pday">
        <div class="pdate">${esc(dayLabel(res, i))}</div>
        ${d.map((id, k) => {
          const r = recipes.find((x) => x.id === id);
          const miss = r ? r.ing.filter((x) => !has(pantry, x[0])).length : 0;
          const sub = r && pantry.length ? `<div class="dishS ${miss ? 'mu' : 'ok'}">${miss ? miss + ' to buy' : 'You have everything'}</div>` : '';
          return `<div class="pslot${per > 1 ? '' : ' one'}">
            ${per > 1 ? `<span class="pname">${esc(slotName(res.slots[k]))}</span>` : ''}
            <div>${r
              ? `<div class="ptitle tap" role="button" tabindex="0" data-act="open" data-v="${esc(r.id)}">${esc(r.name)}</div>${sub}`
              : '<div class="ptitle mu">Recipe removed</div>'}</div>
            <button class="swap" data-act="planSwap" data-v="${i}:${k}" aria-label="Swap ${esc(dayLabel(res, i))} ${esc(slotName(res.slots[k]))}">Swap</button>
          </div>`;
        }).join('')}
      </div>`).join('');
    const buy = shopList(res);
    return `<div class="plan">${setup}
      <div id="planOut">
        <h2 class="sec">Your plan</h2>
        <p class="mu small mt16">${esc(rangeOf(res.range).label)} &middot; ${esc(res.slots.map(slotName).join(', '))}</p>
        ${days}
        <h2 class="sec">To buy</h2>
        ${buy.length
          ? `<p class="mu small mt16">Ingredients you have not marked as in stock, with the number of meals that use them.</p><div class="menu">${buy.map(([name, c]) => `<div class="ing"><span class="in">${esc(name)}</span><span class="lead"></span><span class="am">${c} ${c === 1 ? 'meal' : 'meals'}</span></div>`).join('')}</div>`
          : '<p class="empty">Nothing to buy. You have everything for this plan.</p>'}
        <div class="row even">
          <button class="btn ghost" data-act="planAgain">Reshuffle</button>
          <button class="btn danger" data-act="planClear">Clear plan</button>
        </div>
      </div>
    </div>`;
  }

  /* ---------- render ---------- */
  let renders = 0;
  function render() {
    if (renders++ > 0) $('#app').classList.remove('boot');
    let r = state.open && state.data.recipes.find((x) => x.id === state.open);
    if (state.open && !r) { clearOpen(); r = null; }
    if (state.tab === 'add' && !state.draft) state.draft = draftFrom(state.editId ? state.data.recipes.find((x) => x.id === state.editId) : null);
    view.innerHTML = r ? detailView(r) : state.tab === 'find' ? findView() : state.tab === 'plan' ? planView() : state.tab === 'book' ? bookView() : state.tab === 'profile' ? '<h1>Profile</h1><div id="appbox"></div>' : formView();
    view.querySelectorAll('.fill').forEach((el) => { el.style.width = el.dataset.w + '%'; });
    document.querySelectorAll('#nav .navI').forEach((b) => b.classList.toggle('on', b.dataset.v === state.tab && !r));
    if (!r && state.tab === 'profile') updateAppBox();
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
      name: d.name.trim().slice(0, 80), cats: CATS.map((c) => c.id).filter((id) => d.cats.includes(id)), ing, steps: d.steps.trim(), link: safeUrl(d.link), notes: d.notes.trim(),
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

  /* ---------- meal plan actions ---------- */
  function setPlan(patch) {
    const { plan } = state.data;
    commit({ ...state.data, plan: { ...plan, ...patch } });
  }
  function setOpts(patch) {
    const { plan } = state.data;
    setPlan({ opts: { ...plan.opts, ...patch } }); render();
  }
  function toggleSlot(id) {
    const cur = state.data.plan.opts.slots;
    const next = cur.includes(id) ? cur.filter((x) => x !== id) : SLOTS.map((s) => s.id).filter((x) => x === id || cur.includes(x));
    if (!next.length) return toast('Keep at least one meal');
    setOpts({ slots: next });
  }
  function makePlan(opts) {
    if (!state.data.recipes.length) return toast('Add a recipe first');
    setPlan({ opts, result: buildPlan(opts) }); render();
    const out = $('#planOut'); if (out) out.scrollIntoView({ block: 'start' });
    toast('Plan ready');
  }
  function swapSlot(v) {
    const [d, k] = String(v).split(':').map(Number);
    const { recipes, pantry, plan } = state.data, res = plan.result;
    if (!res || !res.days[d] || res.days[d][k] === undefined) return;
    const day = res.days[d], cur = day[k];
    let pool = recipes.filter((r) => r.id !== cur && !day.includes(r.id));
    if (!pool.length) pool = recipes.filter((r) => r.id !== cur);
    if (!pool.length) return toast('Add another recipe to swap');
    const next = pickOrder(pool, pantry, plan.opts.pantry)[0];
    const days = res.days.map((x, i) => (i === d ? x.map((id, j) => (j === k ? next.id : id)) : x));
    setPlan({ result: { ...res, days } }); render();
  }
  function clearPlan() {
    if (!confirm('Clear this meal plan?')) return;
    setPlan({ result: null }); view.scrollTop = 0; render();
  }

  /* ---------- account + sync (Supabase over plain fetch; optional) ---------- */
  const CFG = window.KN_CONFIG || {};
  const SB = String(CFG.SUPABASE_URL || '').trim().replace(/\/+$/, '');
  const SB_KEY = String(CFG.SUPABASE_ANON_KEY || '').trim();
  const syncOn = /^https:\/\/[^/\s]+$/.test(SB) && !!SB_KEY;
  const META = 'kitchen.sync.v1';
  const meta = (() => { try { const m = JSON.parse(localStorage.getItem(META)); if (m && typeof m === 'object') return m; } catch (e) { /* none yet */ } return {}; })();
  const saveMeta = () => { try { localStorage.setItem(META, JSON.stringify(meta)); } catch (e) { /* ignore */ } };
  const sync = { status: 'idle', detail: '', busy: false, again: false, timer: 0, recovery: null };
  const auth = { open: false, mode: 'in', email: '', err: '', note: '', busy: false };

  async function sb(path, { method = 'GET', body, token, headers } = {}) {
    const res = await fetch(SB + path, {
      method, body: body ? JSON.stringify(body) : undefined,
      headers: { apikey: SB_KEY, 'Content-Type': 'application/json', ...(token ? { Authorization: 'Bearer ' + token } : {}), ...(headers || {}) },
    });
    let json = null; try { json = await res.json(); } catch (e) { /* empty body */ }
    if (!res.ok) {
      const err = new Error((json && (json.error_description || json.msg || json.message)) || 'Request failed (' + res.status + ')');
      err.status = res.status; throw err;
    }
    return json;
  }
  function setSession(j, user) {
    const u = user || j.user || {};
    meta.session = {
      access_token: j.access_token, refresh_token: j.refresh_token,
      expires_at: j.expires_at || Math.floor(Date.now() / 1000) + (j.expires_in || 3600),
      user: { id: u.id, email: u.email },
    };
    saveMeta();
  }
  let refreshing = null;
  function freshToken() {
    const s = meta.session; if (!s) return Promise.reject(new Error('Signed out'));
    if (s.expires_at - 60 > Date.now() / 1000) return Promise.resolve(s.access_token);
    if (!refreshing) {
      refreshing = sb('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: { refresh_token: s.refresh_token } })
        .then((j) => { setSession(j, s.user); return meta.session.access_token; })
        .catch((e) => { if (e.status >= 400 && e.status < 500) endSession('Your session expired. Please sign in again.'); throw e; })
        .finally(() => { refreshing = null; });
    }
    return refreshing;
  }
  function endSession(msg) {
    meta.session = null; meta.rev = null; meta.dirty = false; saveMeta();
    sync.status = 'idle'; clearTimeout(sync.timer);
    if (msg) { auth.err = msg; auth.mode = 'in'; auth.open = true; }
    renderAuth(); refreshAccount();
  }

  const seedIds = new Set(SEED.map((s) => s.id));
  function mergeData(local, remote, first) {
    const byId = new Map(remote.recipes.map((r) => [r.id, r]));
    local.recipes.forEach((r) => { if (first && seedIds.has(r.id) && !byId.has(r.id)) return; byId.set(r.id, r); });
    const pantry = [...new Set(remote.pantry.concat(local.pantry))];
    const plan = first && remote.plan.result ? remote.plan : local.plan;
    return { recipes: [...byId.values()], pantry, plan };
  }
  function applyRemote(d) {
    state.data = d;
    try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* ignore */ }
    if (state.tab !== 'add') render();
  }
  function setStatus(s, detail) { sync.status = s; sync.detail = detail || ''; refreshAccount(); }

  function syncChanged() {
    if (!syncOn || !meta.session) return;
    meta.dirty = true; saveMeta(); setStatus('pending');
    clearTimeout(sync.timer); sync.timer = setTimeout(syncNow, 1200);
  }
  async function syncNow(quiet) {
    if (!syncOn || !meta.session) return;
    if (sync.busy) { sync.again = true; return; }
    sync.busy = true; if (quiet !== true) setStatus('syncing');
    try {
      const token = await freshToken();
      const uid = meta.session.user.id;
      const rows = await sb('/rest/v1/notebooks?select=data,updated_at&user_id=eq.' + encodeURIComponent(uid), { token });
      const row = rows && rows[0];
      let needPush = !row;
      if (row && row.updated_at !== meta.rev) {
        const remote = cleanData(row.data || {});
        if (meta.rev && !meta.dirty) applyRemote(remote);            // another device changed things: take theirs
        else { applyRemote(mergeData(state.data, remote, !meta.rev)); needPush = true; } // first sign-in or both changed: combine
      } else if (row && meta.dirty) needPush = true;
      if (needPush) {
        const sent = state.data;
        const out = await sb('/rest/v1/notebooks?on_conflict=user_id', {
          method: 'POST', token, headers: { Prefer: 'resolution=merge-duplicates,return=representation' },
          body: { user_id: uid, data: sent, updated_at: new Date().toISOString() },
        });
        meta.rev = out && out[0] && out[0].updated_at;
        meta.dirty = state.data !== sent;
      } else { meta.rev = row.updated_at; meta.dirty = false; }
      saveMeta();
      if (meta.dirty) sync.again = true;
      setStatus('ok');
    } catch (e) {
      if (meta.session) setStatus(e.status ? 'error' : 'offline', e.message);
    } finally {
      sync.busy = false;
      if (sync.again && meta.session) { sync.again = false; syncNow(); } else sync.again = false;
    }
  }
  const syncText = () => ({
    syncing: 'Syncing…', pending: 'Saving changes…', ok: 'All changes are saved to your account.',
    offline: 'You are offline. Changes will sync when you reconnect.', error: 'Sync problem: ' + sync.detail,
  }[sync.status] || '');

  function afterSignIn() {
    const uid = meta.session.user.id;
    if (meta.owner && meta.owner !== uid) { // a different person used this device: don't mix notebooks
      state.data = { recipes: SEED.map((r) => ({ ...r })), pantry: [], plan: cleanPlan(null) };
      try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
    }
    meta.owner = uid; meta.rev = null; meta.dirty = false; saveMeta();
    auth.open = false; auth.err = ''; auth.note = ''; renderAuth(); render();
    toast('Signed in'); syncNow();
  }
  function signOut() {
    if (meta.dirty && !confirm('Some changes have not synced yet. Sign out anyway?')) return;
    const token = meta.session && meta.session.access_token;
    if (token) sb('/auth/v1/logout', { method: 'POST', token }).catch(() => {});
    endSession(); toast('Signed out. Your recipes stay on this device.');
  }

  /* sign-in screen */
  function renderAuth() {
    const box = $('#auth'); if (!box) return;
    box.hidden = !auth.open; if (!auth.open) { box.innerHTML = ''; return; }
    const m = auth.mode;
    const T = {
      in: ['Welcome back', 'Sign in to open your notebook on any device.', 'Sign in'],
      up: ['Create an account', 'Your recipes are saved to your account, so every device sees the same notebook.', 'Create account'],
      reset: ['Reset password', 'Enter your email and we will send you a link.', 'Send reset link'],
      newpw: ['New password', 'Choose a new password for your account.', 'Save password'],
    }[m];
    const sw = (mode, label) => `<button type="button" class="linkb" data-act="authMode" data-v="${mode}">${label}</button>`;
    box.innerHTML = `<div class="authCard">
      <h1>${esc(T[0])}</h1><p class="lede">${esc(T[1])}</p>
      <form id="authForm" novalidate>
        ${m !== 'newpw' ? `<label class="label" for="aEmail">Email</label><input id="aEmail" type="email" inputmode="email" autocomplete="email" autocapitalize="none" autocorrect="off" maxlength="120" value="${esc(auth.email)}">` : ''}
        ${m !== 'reset' ? `<label class="label" for="aPass">${m === 'newpw' ? 'New password' : 'Password'}</label><input id="aPass" type="password" autocomplete="${m === 'in' ? 'current-password' : 'new-password'}" maxlength="72">` : ''}
        <p class="err" role="alert">${esc(auth.err)}</p><p class="note" role="status">${esc(auth.note)}</p>
        <button class="btn" type="submit"${auth.busy ? ' disabled' : ''}>${auth.busy ? 'Please wait…' : esc(T[2])}</button>
      </form>
      <div>
        ${m === 'in' ? sw('up', 'New here? Create an account') + sw('reset', 'Forgot password?') : ''}
        ${m === 'up' || m === 'reset' ? sw('in', 'I already have an account') : ''}
        ${m !== 'newpw' ? `<button type="button" class="linkb quiet" data-act="authSkip">Not now, use without an account</button>` : ''}
      </div></div>`;
  }
  async function submitAuth() {
    if (auth.busy) return;
    const email = (($('#aEmail') || {}).value || auth.email || '').trim().toLowerCase();
    const pass = ($('#aPass') || {}).value || '';
    auth.email = email; auth.err = ''; auth.note = '';
    const m = auth.mode;
    if (m !== 'newpw' && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) { auth.err = 'Enter a valid email address.'; return renderAuth(); }
    if (m !== 'reset' && pass.length < 6) { auth.err = 'Password must be at least 6 characters.'; return renderAuth(); }
    auth.busy = true; renderAuth();
    try {
      if (m === 'in') {
        setSession(await sb('/auth/v1/token?grant_type=password', { method: 'POST', body: { email, password: pass } }));
        auth.busy = false; return afterSignIn();
      }
      if (m === 'up') {
        const j = await sb('/auth/v1/signup', { method: 'POST', body: { email, password: pass } });
        if (j && j.access_token) { setSession(j); auth.busy = false; return afterSignIn(); }
        auth.mode = 'in'; auth.note = 'Account created. Check your email for a confirmation link, then sign in.';
      } else if (m === 'reset') {
        await sb('/auth/v1/recover', { method: 'POST', body: { email } });
        auth.mode = 'in'; auth.note = 'If that email has an account, a reset link is on its way.';
      } else if (m === 'newpw' && sync.recovery) {
        const rec = sync.recovery;
        const u = await sb('/auth/v1/user', { method: 'PUT', token: rec.access_token, body: { password: pass } });
        sync.recovery = null; setSession(rec, u); auth.busy = false; return afterSignIn();
      }
    } catch (e) {
      auth.err = e.status ? (e.status === 400 && m === 'in' ? 'Wrong email or password, or the email is not confirmed yet.' : e.message) : 'Could not reach the server. Check your connection.';
    }
    auth.busy = false; renderAuth();
  }
  function openAuth(mode) { auth.open = true; auth.mode = mode || 'in'; auth.err = ''; auth.note = ''; renderAuth(); }
  function refreshAccount() { if (!state.open && state.tab === 'profile') updateAppBox(); }

  /* links from confirmation / reset emails arrive as #access_token=... */
  async function handleEmailLink() {
    const h = new URLSearchParams(location.hash.replace(/^#/, ''));
    if (!h.get('access_token') && !h.get('error_description')) return false;
    history.replaceState({}, '', location.pathname + location.search);
    if (h.get('error_description')) { openAuth('in'); auth.err = h.get('error_description').replace(/\+/g, ' '); renderAuth(); return true; }
    const tok = { access_token: h.get('access_token'), refresh_token: h.get('refresh_token'), expires_in: Number(h.get('expires_in')) || 3600 };
    if (h.get('type') === 'recovery') { sync.recovery = tok; openAuth('newpw'); return true; }
    try { setSession(tok, await sb('/auth/v1/user', { token: tok.access_token })); afterSignIn(); }
    catch (e) { openAuth('in'); auth.err = 'That link has expired. Please sign in.'; renderAuth(); }
    return true;
  }
  function startSync() {
    if (!syncOn) return;
    handleEmailLink().then((handled) => {
      if (!handled && !meta.session && !meta.skipped) openAuth('in');
      else if (meta.session) syncNow();
    });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible' && meta.session) syncNow(); });
    window.addEventListener('focus', () => syncNow(true));
    setInterval(() => { if (document.visibilityState === 'visible' && navigator.onLine && !sync.busy) syncNow(true); }, 10000);
    window.addEventListener('online', () => { if (meta.session) syncNow(); });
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
    const account = !syncOn ? '' : meta.session
      ? `<h2 class="sec">Account</h2><p class="mu small">Signed in as <b>${esc(meta.session.user.email || '')}</b>. ${esc(syncText())}</p>
         <div class="row even tight"><button class="btn ghost" data-act="syncNow">Sync now</button><button class="btn ghost" data-act="signOut">Sign out</button></div>`
      : `<h2 class="sec">Account</h2><p class="mu small">Sign in to see the same recipes on your phone, tablet and computer.</p>
         <button class="btn ghost" data-act="signIn">Sign in or create account</button>`;
    const html = `${account}
      <h2 class="sec">Export recipes</h2>
      <p class="mu small">Download all your recipes. For PDF, choose <b>Save as PDF</b> in the print window.</p>
      <div class="row even tight"><button class="btn ghost" data-act="word">Word</button><button class="btn ghost" data-act="pdf">PDF</button></div>
      ${install ? `<h2 class="sec">Install</h2>${install}` : ''}`;
    if (b.innerHTML !== html) b.innerHTML = html;
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); deferredPrompt = e; updateAppBox(); });
  window.addEventListener('appinstalled', () => { deferredPrompt = null; updateAppBox(); toast('Installed'); });

  /* ---------- export: Word and PDF ---------- */
  function bookLines() {
    const out = [['Title', 'Kitchen Notebook']];
    state.data.recipes.forEach((r) => {
      out.push(['Heading1', r.name]);
      const cats = (r.cats || []).map(catLabel).filter(Boolean).join(', ');
      if (cats) out.push(['', cats]);
      out.push(['Heading2', 'Ingredients']);
      r.ing.forEach(([n, q]) => out.push(['', '• ' + n + (q ? ': ' + q : '')]));
      const steps = String(r.steps || '').split('\n').filter((x) => x.trim());
      if (steps.length) { out.push(['Heading2', 'Method']); steps.forEach((x, i) => out.push(['', (i + 1) + '. ' + x.trim()])); }
      if (r.notes) out.push(['Heading2', 'Notes'], ['', r.notes]);
      if (r.link) out.push(['', r.link]);
    });
    return out;
  }
  function crc32(b) {
    let c = -1;
    for (const x of b) { c ^= x; for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xEDB88320 & -(c & 1)); }
    return (c ^ -1) >>> 0;
  }
  function zip(files) { // uncompressed zip, which is all a .docx needs
    const enc = new TextEncoder(), parts = [], dir = [];
    const le = (...f) => new Uint8Array(f.flatMap(([v, n]) => Array.from({ length: n }, (_, i) => (v >>> (8 * i)) & 255)));
    let off = 0, dirLen = 0;
    files.forEach(([name, text]) => {
      const n = enc.encode(name), d = enc.encode(text);
      const common = [[20, 2], [0x800, 2], [0, 2], [0, 2], [33, 2], [crc32(d), 4], [d.length, 4], [d.length, 4], [n.length, 2], [0, 2]];
      const head = le([0x04034b50, 4], ...common);
      const cen = le([0x02014b50, 4], [20, 2], ...common, [0, 2], [0, 2], [0, 2], [0, 4], [off, 4]);
      parts.push(head, n, d); dir.push(cen, n);
      off += head.length + n.length + d.length; dirLen += cen.length + n.length;
    });
    const end = le([0x06054b50, 4], [0, 2], [0, 2], [files.length, 2], [files.length, 2], [dirLen, 4], [off, 4], [0, 2]);
    return new Blob([...parts, ...dir, end], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  }
  function exportWord() {
    const x = (t) => String(t).replace(/[\x00-\x08\x0B-\x1F]/g, '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    const W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"';
    const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    const rels = (type, target) => `${X}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/${type}" Target="${target}"/></Relationships>`;
    const style = (id, name, size) => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:pPr><w:keepNext/><w:spacing w:before="240" w:after="80"/></w:pPr><w:rPr><w:b/><w:sz w:val="${size}"/></w:rPr></w:style>`;
    const body = bookLines().map(([s, t]) => `<w:p>${s ? `<w:pPr><w:pStyle w:val="${s}"/></w:pPr>` : ''}<w:r><w:t xml:space="preserve">${x(t)}</w:t></w:r></w:p>`).join('');
    const type = (part, kind) => `<Override PartName="/word/${part}.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.${kind}+xml"/>`;
    const blob = zip([
      ['[Content_Types].xml', `${X}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${type('document', 'document.main')}${type('styles', 'styles')}</Types>`],
      ['_rels/.rels', rels('officeDocument', 'word/document.xml')],
      ['word/_rels/document.xml.rels', rels('styles', 'styles.xml')],
      ['word/styles.xml', `${X}<w:styles ${W}>${style('Title', 'Title', 48)}${style('Heading1', 'heading 1', 32)}${style('Heading2', 'heading 2', 24)}</w:styles>`],
      ['word/document.xml', `${X}<w:document ${W}><w:body>${body}</w:body></w:document>`],
    ]);
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'kitchen-notebook.docx';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    toast('Word file downloaded');
  }
  function exportPdf() {
    const tag = { Title: 'h1', Heading1: 'h2', Heading2: 'h3' };
    $('#printArea').innerHTML = bookLines().map(([s, t]) => `<${tag[s] || 'p'}>${esc(t)}</${tag[s] || 'p'}>`).join('');
    window.print();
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
      case 'cat': state.cat = v; render(); break;
      case 'toggleCat': {
        const d = state.draft; if (!d || !CATS.some((c) => c.id === v)) break;
        d.cats = d.cats.includes(v) ? d.cats.filter((x) => x !== v) : d.cats.concat(v);
        el.classList.toggle('on', d.cats.includes(v)); el.setAttribute('aria-pressed', String(d.cats.includes(v)));
        break;
      }
      case 'install':
        if (deferredPrompt) { deferredPrompt.prompt(); deferredPrompt.userChoice.finally(() => { deferredPrompt = null; updateAppBox(); }); }
        break;
      case 'signIn': openAuth('in'); break;
      case 'signOut': signOut(); break;
      case 'syncNow': syncNow(); break;
      case 'authMode': auth.mode = v; auth.err = ''; auth.note = ''; renderAuth(); break;
      case 'authSkip': auth.open = false; meta.skipped = true; saveMeta(); renderAuth(); break;
      case 'word': exportWord(); break;
      case 'pdf': exportPdf(); break;
      case 'planRange': setOpts({ range: v }); break;
      case 'planSlot': toggleSlot(v); break;
      case 'planPantry': setOpts({ pantry: !state.data.plan.opts.pantry }); break;
      case 'planMake': makePlan(state.data.plan.opts); break;
      case 'planAgain': {
        const { plan } = state.data;
        if (plan.result) makePlan({ range: plan.result.range, slots: plan.result.slots, pantry: plan.opts.pantry });
        break;
      }
      case 'planSwap': swapSlot(v); break;
      case 'planClear': clearPlan(); break;
    }
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.id === 'pantryInp') { e.preventDefault(); addPantry(); }
    else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches('[role="button"][data-act]')) { e.preventDefault(); e.target.click(); }
  });
  document.addEventListener('input', (e) => {
    const t = e.target;
    if (t.id === 'aEmail') auth.email = t.value;
    else if (t.id === 'q') { state.q = t.value; $('#list').innerHTML = listHtml(); }
    else if (t.dataset && t.dataset.k && state.draft) state.draft[t.dataset.k] = t.value;
  });
  document.addEventListener('submit', (e) => { if (e.target.id === 'authForm') { e.preventDefault(); submitAuth(); } });
  /* ---------- boot ---------- */
  history.replaceState({}, '');
  $('#app').classList.add('boot');
  render();
  startSync();
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      if (hadController && !reloaded) { reloaded = true; location.reload(); }
    });
    window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
  }
})();