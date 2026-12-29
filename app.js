const $ = (s, el = document) => el.querySelector(s), $$ = (s, el = document) => [...el.querySelectorAll(s)];
const root = document.documentElement, N = ITEMS.length, peso = n => '₱' + Math.round(n).toLocaleString('en-US');
const by = id => ITEMS.find(d => d.id === id), wait = ms => new Promise(r => setTimeout(r, ms)), rnd = (a, b) => a + Math.random() * (b - a);
const vars = d => `--bg:${d.bg};--glow:${d.glow};--accent:${d.accent};--ink:${d.ink}`;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('tagay-' + k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem('tagay-' + k, JSON.stringify(v)); } catch {} } };
gsap.registerPlugin(ScrollTrigger);
/* Many Windows laptops have animations switched off. Start still there, with a clear Play button. */
let calm = matchMedia('(prefers-reduced-motion: reduce)').matches && !store.get('motion', false);
root.classList.toggle('calm', calm);
let bag = store.get('bag', []), leave = []; // leave: clean-up jobs for the page being closed
const heads = (a, b) => `<h2 class="duo"><span>${a}</span><em>${b}</em></h2>`;
const seg = (g, list, on, sub) => `<div class="seg" role="group" aria-label="${g}">${list.map((x, i) => `<button type="button" data-g="${g}" data-i="${i}" aria-pressed="${i === on}">${x}${sub ? `<small>${sub[i]}</small>` : ''}</button>`).join('')}</div>`;

/* ---------- options shared by the showcase and the product page ---------- */
const fresh = () => ({ size: 0, ice: 1, sweet: 0, adds: [], qty: 1 });
const total = (d, o) => (d.price + SIZES[o.size][2] + o.adds.reduce((s, i) => s + ADDS[i][1], 0)) * o.qty;
const form = (o, id) => `<p class="lb">Size</p>${seg('size', SIZES.map(s => s[0]), o.size, SIZES.map(s => s[1]))}
  <p class="lb">Ice</p>${seg('ice', ICES, o.ice)}<p class="lb">Sweetness</p>${seg('sweet', SWEETS, o.sweet)}
  <p class="lb">Extras</p>${ADDS.map(([n, p], i) => `<label class="add"><input type="checkbox" id="${id}-x${i}" data-x="${i}" ${o.adds.includes(i) ? 'checked' : ''}><span>${n}</span><i>+${peso(p)}</i></label>`).join('')}
  <div class="buy"><div class="qty"><button type="button" data-q="-1" aria-label="Fewer">−</button><output>1</output><button type="button" data-q="1" aria-label="More">+</button></div><button type="button" class="pill add-btn"><span>Add</span><b></b></button></div>`;
function wire(el, getD, o, changed) {
  el.innerHTML = form(o, el.closest('.panel') ? 'h' : 'p');
  const paint = () => { $$('[data-g]', el).forEach(b => b.setAttribute('aria-pressed', +b.dataset.i === o[b.dataset.g])); $$('[data-x]', el).forEach(c => c.checked = o.adds.includes(+c.dataset.x)); $('output', el).textContent = o.qty; $('.add-btn b', el).textContent = peso(total(getD(), o)); changed?.(o); };
  el.onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.g) o[b.dataset.g] = +b.dataset.i; if (b.dataset.q) o.qty = Math.min(20, Math.max(1, o.qty + +b.dataset.q)); if (b.classList.contains('add-btn')) return put(getD(), o, b); paint(); };
  el.onchange = () => { o.adds = $$('[data-x]:checked', el).map(c => +c.dataset.x); paint(); };
  paint(); return paint;
}
function put(d, o, from) {
  const same = bag.find(l => l.id === d.id && l.size === o.size && l.ice === o.ice && l.sweet === o.sweet && String(l.adds) === String(o.adds));
  if (same) same.qty = Math.min(20, same.qty + o.qty); else bag.push({ id: d.id, size: o.size, ice: o.ice, sweet: o.sweet, adds: [...o.adds], qty: o.qty });
  saveBag(); fly(d, from); toast(`${d.name} is in your order`);
}
function saveBag() { store.set('bag', bag); $('#bagN').textContent = bag.reduce((s, l) => s + l.qty, 0); }
function fly(d, from) {
  if (calm || !from) return; const a = from.getBoundingClientRect(), b = $('#bagBtn').getBoundingClientRect(), i = new Image(); i.src = `media/hero-${d.id}-s.webp`; i.className = 'fly'; document.body.append(i);
  gsap.timeline({ onComplete() { i.remove(); } }).fromTo(i, { x: a.left + a.width / 2 - 70, y: a.top - 90, scale: .3, opacity: 0 }, { scale: 1, opacity: 1, duration: .28, ease: 'back.out(2)' })
    .to(i, { x: b.left + b.width / 2 - 70, duration: .75, ease: 'power1.in' }, .26).to(i, { y: b.top - 60, rotation: 200, scale: .16, duration: .75, ease: 'power2.inOut' }, .26).fromTo('#bagN', { scale: 1.7 }, { scale: 1, duration: .5, ease: 'back.out(3)' }, 1);
}
let toastT; const toast = t => { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 2400); };
const card = d => `<article class="card" style="${vars(d)}"><a href="#item-${d.id}" aria-label="${d.name}"></a><b class="card-word" style="--n:${Math.max(5, d.word.length)}" aria-hidden="true">${d.word}</b><img src="media/hero-${d.id}.webp" alt="" loading="lazy" width="1024" height="1152">
  <div class="card-t"><small>${d.kind}</small><h3>${d.name}</h3><p>${d.tag}</p><div><span><i>From</i> ${peso(d.price)}</span><button type="button" data-quick="${d.id}" aria-label="Add ${d.name} to your order">+</button></div></div></article>`;
addEventListener('click', e => { const q = e.target.closest('[data-quick]'); if (q) put(by(q.dataset.quick), fresh(), q); });

/* ---------- pages ---------- */
const PAGES = {};
PAGES.home = () => `
<section class="hero" id="hero"><div class="hero-in">
  <h1 class="sr">Tagay: three cocktails and three mocktails, made in Davao</h1>
  <div class="word" id="word" aria-hidden="true"></div><canvas class="bits" id="back" aria-hidden="true"></canvas>
  <div class="glass" id="glass"><img id="still" alt="" width="1024" height="1152"><canvas id="film" aria-hidden="true"></canvas></div><canvas class="bits front" id="front" aria-hidden="true"></canvas>
  <div class="info" id="info"><p class="roll idx"><span><b id="iNum"></b><i id="iKind"></i></span></p><p class="roll nm"><span id="iName"></span></p><p class="roll tg"><span id="iTag"></span></p><p class="roll ds"><span id="iLine"></span></p><p class="roll chips"><span id="iChips"></span></p><p class="roll pr"><span><i>From</i><b id="iPrice"></b></span></p></div>
  <aside class="panel" id="panel" aria-label="Customise this drink"><h2>Make it yours</h2><div id="opts"></div></aside>
  <div class="pick"><button id="prev" aria-label="Previous drink">‹</button><div class="thumbs">${ITEMS.map((d, i) => `<button data-t="${i}" aria-label="${d.name}"><img src="media/hero-${d.id}-s.webp" alt="" width="360" height="405"></button>`).join('')}</div><button id="next" aria-label="Next drink">›</button></div>
  <div class="prog"><b id="pNum">01</b><i><s id="pBar"></s></i><b>0${N}</b><span>Drag to explore</span></div>
  <button class="play" id="play"><i aria-hidden="true"></i>Play animation</button>
</div></section>
<div class="tick" aria-hidden="true"><div>${('<span>Shaken to order</span><u></u><span>Fresh fruit only</span><u></u><span>Cocktails</span><u></u><span>Zero proof</span><u></u><span>Made in Davao</span><u></u>').repeat(4)}</div></div>
<section class="sec cream" id="menu"><header class="rev">${heads('Six drinks.', 'Pick a side.')}<p>Three with alcohol, three without, and the same care in every glass. Tap the plus for a regular, or open a drink to set it up your way.</p></header>
  <div class="grid">${ITEMS.map(card).join('')}</div><p class="mid"><a class="dark big" href="#shop">See the whole menu</a></p></section>
<section class="sec dark-s" id="story"><div class="two"><div class="art" id="art"><b aria-hidden="true">Ta<br>gay</b><img class="a1" src="media/hero-mango.webp" alt="Mango margarita" loading="lazy"><img class="a2" src="media/hero-ube.webp" alt="Ube colada" loading="lazy"></div>
  <div class="rev">${heads('One glass.', 'Everybody in.')}<p>Tagay is what you say when the glass comes round to you. One person pours, everyone takes a turn, and nobody drinks alone.</p><p>We built a bar around that. Fruit from the market, coffee from Batangas, and as much thought in the drinks without alcohol as in the ones with it, so the driver gets a proper glass too.</p>
  <dl class="facts"><div><dt>3</dt><dd>Cocktails</dd></div><div><dt>3</dt><dd>Zero proof</dd></div><div><dt>3</dt><dd>Sizes, up to a litre</dd></div><div><dt>4-12</dt><dd>Open every day</dd></div></dl></div></div></section>
<section class="sec dark-s look" id="lookbook"><header class="rev">${heads('Seen at', 'the bar.')}<p>The six drinks poured, shaken and lifted. Tap a photo to see it up close.</p><div class="ctl"><span><b id="gN">01</b> / ${PHOTOS.length}</span><button id="gP" aria-label="Scroll photos back">‹</button><button id="gF" aria-label="Scroll photos forward">›</button></div></header>
  <div class="strip" id="strip" tabindex="0" aria-label="Photos from the bar">${PHOTOS.map(([f, a], i) => `<button data-ph="${i}" aria-label="Open photo ${i + 1}: ${a}"><img src="media/${f}.jpg" alt="${a}" loading="lazy" width="768" height="1024"></button>`).join('')}</div></section>
<section class="sec cream" id="how"><header class="rev">${heads('Yours in', 'three moves.')}</header><ol class="steps">
  <li class="rev"><svg viewBox="0 0 32 32"><path d="M5 6h22L16 18zM16 18v9m-6 0h12M9 10h14"/></svg><h3>Pick a drink</h3><p>Three cocktails and three mocktails. Every one can be changed.</p></li>
  <li class="rev"><svg viewBox="0 0 32 32"><path d="M4 9h13m6 0h5M4 23h5m6 0h13"/><circle cx="20" cy="9" r="3"/><circle cx="12" cy="23" r="3"/></svg><h3>Make it yours</h3><p>Choose the size, the ice and how sweet, then add a chilli rim or fruit.</p></li>
  <li class="rev"><svg viewBox="0 0 32 32"><path d="M2 8h17v14H2zM19 13h6l5 5v4H19z"/><circle cx="8" cy="24" r="3"/><circle cx="24" cy="24" r="3"/></svg><h3>Raise the glass</h3><p>Pick it up, or get it sealed and cold at your door in Davao.</p></li></ol></section>
<section class="sec book" id="table"><div class="two"><div class="rev">${heads('Your table', 'is waiting.')}<p>Book a seat at the bar or a table for the whole group. Tell us who is driving and we will look after them.</p><dl class="rows"><div><dt>Hours</dt><dd>Every day, 4 PM to midnight</dd></div><div><dt>Where</dt><dd>Davao City, Philippines</dd></div><div><dt>Who</dt><dd>18 and over after 9 PM</dd></div></dl></div>
  <form class="ticket" id="tableForm" novalidate><div class="f2"><label>Name<input id="f-name" name="name" autocomplete="name" required></label><label>Phone<input id="f-phone" name="phone" type="tel" inputmode="tel" placeholder="09XX XXX XXXX" autocomplete="tel" required></label></div>
  <div class="f3"><label>Date<input id="f-date" name="date" type="date" required></label><label>Time<select id="f-time" name="time">${Array.from({ length: 15 }, (_, i) => { const m = 960 + i * 30, h = Math.floor(m / 60); return `<option ${i === 6 ? 'selected' : ''}>${h > 12 ? h - 12 : h}:${m % 60 ? '30' : '00'} ${h > 11 ? 'PM' : 'AM'}</option>`; }).join('')}</select></label><div class="fl"><span id="pcL">Guests</span><div class="qty" role="group" aria-labelledby="pcL"><button type="button" data-p="-1" aria-label="Fewer">−</button><output id="pc">3</output><button type="button" data-p="1" aria-label="More">+</button></div></div></div>
  <label>Anything we should know?<textarea id="f-note" name="note" rows="3" placeholder="A birthday, an allergy, who is driving"></textarea></label><hr><button class="pill big wide">Book my table</button><p class="msg" id="tableMsg" role="status"></p></form></div></section>`;

PAGES.shop = () => `<section class="sec cream top"><header class="shop-h">${heads('Pick your', 'poison. Or not.')}<p>Cocktails and mocktails, shaken to order. Choose the size, ice and sweetness, then pick it up in Davao or have it delivered.</p><div class="filters" role="group" aria-label="Filter">${['All', ...new Set(ITEMS.map(d => d.kind))].map((k, i) => `<button data-f="${k}" aria-pressed="${!i}">${k}</button>`).join('')}</div></header><div class="grid" id="shopGrid">${ITEMS.map(card).join('')}</div></section>`;

PAGES.item = d => `<section class="sec cream top" style="${vars(d)}"><div class="prod"><div class="shots"><div class="shot" id="shot"><img src="media/look-${d.id}.jpg" alt="${d.name} in its glass"></div><div class="mini">${[`look-${d.id}.jpg`, `det-${d.id}.jpg`, `hero-${d.id}.webp`].map((f, i) => `<button data-s="${f}" aria-pressed="${!i}" aria-label="Photo ${i + 1}"><img src="media/${f}" alt=""></button>`).join('')}</div></div>
  <div class="det"><a class="back" href="#shop">Back to the menu</a><p class="knd">${d.kind}</p><h1>${d.name}</h1><p class="tg2">${d.tag}</p><p>${d.line}</p><p>${d.more}</p><p class="chips2">${d.chips.map(c => `<span>${c}</span>`).join('')}</p><p class="price">${peso(d.price)}</p><div class="opts" id="opts"></div></div></div>
  <h2 class="also">Next round</h2><div class="grid">${[1, 2, 3].map(k => card(ITEMS[(ITEMS.indexOf(d) + k) % N])).join('')}</div></section>`;

const arches = () => `<div class="arches" aria-hidden="true">${['pakwan', 'mango', 'pandan'].map(k => `<div style="${vars(by(k))}"><img src="media/look-${k}.jpg" alt=""></div>`).join('')}</div>`;
const stepper = n => `<ol class="stp">${['Order', 'Details', 'Done'].map((s, i) => `<li ${i === n ? 'aria-current="step"' : ''}><b>${i + 1}</b>${s}</li>`).join('')}</ol>`;
const band = (n, a, b, p, extra = '') => `<section class="band"><div>${n === null ? '' : stepper(n)}<h1 class="duo"><span>${a}</span><em>${b}</em></h1><p>${p}</p>${extra}</div>${arches()}</section>`;
const lines = edit => bag.map((l, i) => { const d = by(l.id); return `<li><div class="ln-i" style="${vars(d)}"><img src="media/hero-${d.id}-s.webp" alt=""></div><div><h3>${d.name}</h3><p>${SIZES[l.size][0]}, ${ICES[l.ice].toLowerCase()} ice, ${SWEETS[l.sweet].toLowerCase()} sweetness${l.adds.length ? '<br>' + l.adds.map(x => ADDS[x][0]).join(', ') : ''}</p>${edit ? `<div class="qty"><button data-l="${i}" data-d="-1" aria-label="Fewer ${d.name}">−</button><output>${l.qty}</output><button data-l="${i}" data-d="1" aria-label="More ${d.name}">+</button></div>` : `<p>Quantity ${l.qty}</p>`}</div><b>${peso(total(d, l))}</b></li>`; }).join('');
const sum = () => bag.reduce((s, l) => s + total(by(l.id), l), 0), ship = () => sum() >= 1000 ? 0 : 80;
const sums = () => `<dl class="sums"><div><dt>Drinks</dt><dd>${peso(sum())}</dd></div><div><dt>Delivery in Davao</dt><dd>${ship() ? peso(ship()) : 'Free'}</dd></div><div class="tot"><dt>Total</dt><dd>${peso(sum() + ship())}</dd></div></dl>`;
PAGES.bag = () => bag.length ? band(0, 'Your order', 'looks good.', 'Change quantities here. Delivery in Davao is free from ₱1,000.') + `<section class="sheet2"><div class="white"><ul class="lines" id="lines">${lines(true)}</ul></div><div class="white side">${sums()}<a class="pill big wide" href="#checkout">Go to details</a><a class="back" href="#shop">Back to the menu</a></div></section>`
  : band(0, 'Your glass', 'is empty.', 'Nothing ordered yet. Six drinks are waiting at the bar.', '<a class="pill big" href="#shop">See the menu</a>') + `<section class="sheet2 one"><div class="white"><h2 class="ctr">Start with a favourite</h2><div class="grid">${['mango', 'ternate', 'pakwan'].map(k => card(by(k))).join('')}</div></div></section>`;
PAGES.checkout = () => bag.length ? band(1, 'Where to', 'send it?', 'This is a sample bar, so nothing leaves this page and nothing is charged.') + `<section class="sheet2"><form class="white cform" id="outForm" novalidate><div class="f2"><label>Name<input id="c-name" name="name" autocomplete="name" required></label><label>Phone<input id="c-phone" name="phone" type="tel" inputmode="tel" placeholder="09XX XXX XXXX" autocomplete="tel" required></label></div>
  <label>Address in Davao<input id="c-addr" name="address" autocomplete="street-address" required></label><fieldset><legend>How do you want it?</legend><label class="rad"><input type="radio" id="c-way1" name="way" value="Delivery" checked><span>Delivery, pay in cash at the door</span></label><label class="rad"><input type="radio" id="c-way2" name="way" value="Pickup"><span>Pick up at the bar</span></label></fieldset>${bag.some(l => by(l.id).kind === 'Cocktails') ? '<label class="rad"><input type="checkbox" id="c-age" name="age" required><span>I am 18 or older. This order has alcohol in it.</span></label>' : ''}<button class="pill big wide">Place sample order</button><p class="msg" role="status"></p></form><div class="white side"><ul class="lines sm">${lines(false)}</ul>${sums()}</div></section>` : PAGES.bag();
PAGES.done = () => { const o = store.get('order', null); return o ? band(2, 'Shaking', 'starts now.', `Sample order ${o.no}. Keep the number to track it.`, `<a class="pill big" href="#track">Track this order</a>`) + `<section class="sheet2 one"><div class="white"><h2 class="ctr">What happens next</h2>${stages(o)}</div></section>` : PAGES.bag(); };
const STG = [['We call', 'A quick ring to confirm the address.'], ['We shake', 'Fruit cut, ice in, shaken to order.'], ['We seal', 'Capped cold and packed upright.'], ['You pour', 'At your door or across the bar.']];
const stages = o => { const at = Math.min(3, Math.floor((Date.now() - o.at) / 45000)); return `<ol class="stg">${STG.map(([a, b], i) => `<li class="${i < at ? 'ok' : i === at ? 'now' : ''}"><b>${i + 1}</b><div><h3>${a}</h3><p>${b}</p></div></li>`).join('')}</ol>`; };
PAGES.track = () => { const o = store.get('order', null); return band(null, 'Where are', 'my drinks?', 'Enter your order number and phone. No account needed.') + `<section class="sheet2"><form class="white cform" id="trkForm" novalidate><h2>Find your order</h2><label>Order number<input id="t-no" name="no" placeholder="TGY-0000" value="${o ? o.no : ''}" required></label><label>Phone<input id="t-phone" name="phone" type="tel" inputmode="tel" placeholder="The number you ordered with" required></label><button class="pill big wide">Track it</button><p class="msg" role="status">${o ? '' : 'Place a sample order first and its number will work here.'}</p></form><div class="white" id="trkOut">${stages({ at: Date.now() + 9e9 })}</div></section>`; };

/* ---------- showcase ---------- */
let show = null;
function hero() {
  const stage = new Stage($('#film')), still = $('#still'), glass = $('#glass'), word = $('#word'), opt = fresh();
  let now = store.get('last', 0) % N, want = now, dirW = 1, busy = false, fast = false, alive = true, seen = true, over = false, grab = null, auto, locked = false;
  const D = () => ITEMS[now], pose = { x: 0, v: 0, r: 0, s: 1, o: 1, hot: 0, fit: 1, px: 0, py: 0, mx: 0, my: 0 };
  const paint = wire($('#opts'), D, opt);
  const colour = (d, t = .8) => gsap.to(root, { '--bg': d.bg, '--glow': d.glow, '--accent': d.accent, '--ink': d.ink, duration: calm ? 0 : t, ease: 'power2.inOut', overwrite: 'auto' });
  const fitWord = () => { word.style.fontSize = '100px'; const w = [...word.children].reduce((s, c) => s + c.offsetWidth, 0); word.style.fontSize = Math.min(100 * word.clientWidth * .96 / w, glass.offsetHeight * .56) + 'px'; };
  function fill() {
    const d = D(); $('#iNum').textContent = '0' + (now + 1); $('#iKind').textContent = d.kind; $('#iName').textContent = d.name; $('#iTag').textContent = d.tag; $('#iLine').textContent = d.line; $('#iPrice').textContent = peso(d.price);
    $('#iChips').innerHTML = d.chips.map(c => `<i>${c}</i>`).join(''); word.innerHTML = [...d.word].map(c => `<span>${c}</span>`).join(''); still.src = `media/hero-${d.id}.webp`; still.alt = d.name; fitWord(); paint(); store.set('last', now);
    $('#mbName').textContent = d.name; $('#mbTotal').textContent = peso(total(d, opt)); marks();
  }
  const marks = () => { $$('[data-t]').forEach((b, i) => b.setAttribute('aria-current', i === want)); $('#pNum').textContent = '0' + (want + 1); $('#pBar').style.transform = `scaleX(${(want + 1) / N})`; };
  /* a few loose pieces hang around the drink: ice, garnish and bubbles, some behind the glass and some in front */
  const ctx = [$('#back'), $('#front')].map(c => c.getContext('2d')), pics = Array.from({ length: 8 }, (_, i) => Object.assign(new Image(), { src: `media/bit${i}.webp` }));
  const bits = [[-.40, -.22, .07, 0, 0], [.43, -.04, .075, 1, 1], [-.36, .12, .06, 1, 2], [.37, -.34, .05, 0, 1], [.44, .38, .115, 1, 0, 5]].map(([x, y, s, z, k, blur]) => ({ x, y, s, z, k, blur, a: rnd(0, 6), sp: rnd(.35, .6), g: 0 }));   // x, y and size in glass heights, layer, which of the drink's pieces
  const bubbles = [[-.31, -.38, .022], [.30, -.44, .014], [.47, .14, .02], [-.42, -.05, .013], [.33, .30, .018], [-.40, .40, .03]].map(([x, y, s], i) => ({ x, y, s, z: i % 2, a: i * 1.7, sp: rnd(.4, .8), g: 0 }));
  const text = () => [...$$('#info .roll>*')];
  async function run(first) {
    if (busy) return; busy = true; clearTimeout(auto);
    while (alive && want !== now) {
      const dir = dirW, to = want, old = D(), d = ITEMS[to], q = () => fast ? .5 : 1; marks(); colour(d, .65);
      if (calm) { now = to; fill(); continue; }
      if (stage.ok) stage.pic(d.id);
      const side = innerWidth * (innerWidth > 820 ? .28 : .55);
      /* the change: the drink slides away and fades while the letters roll up, a short breath, then the next one slides in from the other side */
      gsap.to(word.children, { yPercent: -110, duration: .34 * q(), ease: 'power2.in', stagger: { each: .025, from: dir > 0 ? 'start' : 'end' } }); gsap.to(text(), { yPercent: -115, duration: .3 * q(), ease: 'power2.in', stagger: .025 });
      gsap.killTweensOf(pose); await gsap.to(pose, { x: -dir * side, r: -dir * 6, o: 0, duration: .42 * q(), ease: 'power2.in' });
      if (!alive) return; now = to; fill(); if (stage.ok) await stage.show(d); gsap.set(word.children, { yPercent: 110 }); gsap.set(text(), { yPercent: 115 }); await wait(70 * q()); if (!alive) return;
      gsap.fromTo(pose, { x: dir * side, r: dir * 9 }, { x: 0, r: 0, duration: .85 * q(), ease: 'power3.out' }); gsap.fromTo(pose, { o: 0 }, { o: 1, duration: .4 * q(), ease: 'none' });
      gsap.to(word.children, { yPercent: 0, duration: .7 * q(), delay: .06, ease: 'power3.out', stagger: { each: .04, from: dir > 0 ? 'start' : 'end' } }); gsap.to(text(), { yPercent: 0, duration: .7 * q(), delay: .14, ease: 'power3.out', stagger: .06 });
      const p = { v: old.price }; gsap.to(p, { v: d.price, duration: .8, ease: 'expo.out', onUpdate() { if (D() === d) $('#iPrice').textContent = peso(p.v); } });
      await wait(720 * q()); fast = false;
    }
    if (!alive) return; busy = false; if (!calm && stage.ok) warm(); again();
  }
  const warm = () => { for (const k of [1, N - 1]) stage.pic(ITEMS[(now + k) % N].id); };
  function go(i, dir, own) { i = (i + N) % N; if (i === want) return; if (!own) locked = true; dirW = dir; want = i; marks(); if (busy) { fast = true; } run(); }
  const step = d => go(want + d, d), again = () => { clearTimeout(auto); if (!calm && !locked) auto = setTimeout(() => seen && !over && !document.hidden && !locked ? go(want + 1, 1, true) : again(), 7000); };
  $('#prev').onclick = () => step(-1); $('#next').onclick = () => step(1); $$('[data-t]').forEach(b => b.onclick = () => go(+b.dataset.t, +b.dataset.t > want ? 1 : -1));
  const key = e => { if (!seen || $('#box').open || e.target.closest('input,select,textarea,.strip')) return; if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); };
  const H = $('#hero');
  H.onpointerdown = e => { if (e.button || busy || e.target.closest('button,a,input,label,.panel')) return; if (e.pointerType === 'mouse') e.preventDefault(); grab = { id: e.pointerId, x: e.clientX, y: e.clientY, dx: 0, t: performance.now() }; };
  const move = e => { if (seen) { pose.mx = e.clientX / innerWidth - .5; pose.my = e.clientY / innerHeight - .5; } if (!grab || e.pointerId !== grab.id) return; grab.dx = e.clientX - grab.x; if (e.pointerType === 'mouse' && !e.buttons) drop(true); };
  const drop = ok => { if (!grab) return; const { dx, t } = grab, v = Math.abs(dx) / (performance.now() - t); grab = null; if (ok && (Math.abs(dx) > 70 || (Math.abs(dx) > 26 && v > .45))) step(dx < 0 ? 1 : -1); }, up = () => drop(true), off = () => drop(false);
  glass.onpointerenter = e => over = e.pointerType === 'mouse'; glass.onpointerleave = () => over = false; $('#panel').addEventListener('pointerdown', () => { locked = true; clearTimeout(auto); });
  /* one clock moves the drink, so a drag never fights another animation */
  function frame(time, ms) {
    if (!seen) return; const dt = Math.min(ms, 50) / 1000, h = glass.offsetHeight, k = 1 - Math.exp(-dt * 5);
    if (grab) pose.dx = grab.dx * .5; else { pose.v += (-(pose.dx || 0) * 170 - pose.v * 19) * dt; pose.dx = (pose.dx || 0) + pose.v * dt; }
    pose.hot += ((over || grab ? 1 : 0) - pose.hot) * k; pose.px += (pose.mx - pose.px) * k * .6; pose.py += (pose.my - pose.py) * k * .6; pose.fit += ([1, 1.04, 1.08][opt.size] - pose.fit) * k; stage.pale += (opt.sweet * .5 - stage.pale) * k; stage.frost += (opt.ice * .5 - stage.frost) * k;
    const fl = Math.sin(time * 1.300) * 7; glass.style.transform = `translate3d(${pose.x + pose.dx + pose.px * 22}px,${fl}px,0) rotate(${pose.r + pose.dx * .025 + pose.px * 1.5}deg) scale(${pose.s * (1 + pose.hot * .02) * pose.fit})`; glass.style.opacity = pose.o;
    word.style.transform = `translate3d(${pose.px * -34}px,0,0)`; stage.hot = pose.hot; stage.px = .5 + pose.mx * innerWidth / glass.offsetWidth; stage.py = .5 + (pose.my * innerHeight + 22) / h; if (stage.ok && stage.draw(time)) glass.classList.add('rolling');
    for (const c of ctx) { const W = c.canvas.clientWidth, Hh = c.canvas.clientHeight; if (c.canvas.width !== W) c.canvas.width = W; if (c.canvas.height !== Hh) c.canvas.height = Hh; c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, W, Hh); }
    const cx = glass.offsetLeft + glass.offsetWidth / 2, cy = glass.offsetTop + h / 2, blit = (p, z, x, y, s, r, o) => { if (!p.im.naturalWidth || o <= 0) return; const c = ctx[z], q = s * h / Math.max(p.im.naturalWidth, p.im.naturalHeight); c.globalAlpha = Math.min(1, o); c.setTransform(q, 0, 0, q, cx + x, cy + y); c.rotate(r); c.filter = p.blur ? `blur(${p.blur}px)` : 'none'; c.drawImage(p.im, -p.im.naturalWidth / 2, -p.im.naturalHeight / 2); c.filter = 'none'; };
    const away = busy && pose.o < .99 ? 0 : 1, near = 1 - Math.exp(-dt * (away ? 4 : 14));
    for (const p of bits) { p.g += (away - p.g) * near; if (p.g < .02) p.im = pics[D().bits[p.k]]; if (p.im) blit(p, p.z, p.x * h + Math.sin(time * p.sp + p.a) * 8 - pose.px * 60 * (p.z + .5), p.y * h + Math.cos(time * p.sp * 1.3 + p.a) * 11 - pose.py * 40 * (p.z + .5), p.s * p.g, Math.sin(time * p.sp * .5 + p.a) * .5, p.g); }
    for (const p of bubbles) { p.g += (away - p.g) * near; const c = ctx[p.z], R = p.s * h * p.g, x = cx + p.x * h + Math.sin(time * p.sp + p.a) * 7 - pose.px * 50, y = cy + p.y * h + Math.cos(time * p.sp + p.a) * 12 - pose.py * 30; if (R < 1) continue; c.setTransform(1, 0, 0, 1, x, y); c.globalAlpha = p.g; const f = c.createRadialGradient(-R * .35, -R * .4, 0, 0, 0, R); f.addColorStop(0, '#ffffffc0'); f.addColorStop(.3, '#ffffff30'); f.addColorStop(.8, '#ffffff14'); f.addColorStop(1, '#ffffff70'); c.fillStyle = f; c.beginPath(); c.arc(0, 0, R, 0, 7); c.fill(); }
  }
  /* without animation the size and sweetness still show on the picture */
  $('#opts').addEventListener('click', () => { $('#mbTotal').textContent = peso(total(D(), opt)); if (calm) { still.style.transform = `scale(${[1, 1.04, 1.08][opt.size]})`; still.style.filter = opt.sweet ? `saturate(${1 - opt.sweet * .17}) brightness(${1 + opt.sweet * .05})` : ''; } }); $('#opts').addEventListener('change', () => { $('#mbTotal').textContent = peso(total(D(), opt)); });
  let rz; const size = () => { clearTimeout(rz); rz = setTimeout(fitWord, 150); };
  const L = [['keydown', key], ['pointermove', move], ['pointerup', up], ['pointercancel', up], ['blur', off], ['resize', size]]; L.forEach(([a, b]) => addEventListener(a, b));
  let buyOn = false; const bar = () => { const on = innerWidth <= 820 && seen && !buyOn; $('#mbuy').classList.toggle('on', on); $('#mbuy').inert = !on; };
  const ios = [new IntersectionObserver(([e]) => { seen = e.isIntersecting; bar(); }), new IntersectionObserver(([e]) => { buyOn = e.isIntersecting; bar(); })]; ios[0].observe(H); ios[1].observe($('#opts .buy'));
  $('#mbAdd').onclick = () => put(D(), opt, $('#mbAdd')); $('#mbEdit').onclick = () => $('#panel').scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'center' });
  colour(D(), 0); fill(); document.fonts.load('900 100px Archivo').then(() => alive && fitWord());
  async function start(tap) {
    gsap.ticker.add(frame); if (stage.ok) { await stage.show(D()); warm(); } if (!alive) return; if (tap) { locked = false; go(now + 1, 1, true); } else again();
  }
  $('#play').onclick = async () => { $('#play').lastChild.textContent = 'Loading'; if (stage.ok) await stage.pic(D().id).ok; calm = false; store.set('motion', true); root.classList.remove('calm'); still.style.transform = still.style.filter = ''; motion(); start(true); };
  if (!calm) { start(); gsap.from(word.children, { yPercent: 110, duration: 1, ease: 'expo.out', stagger: .05, delay: .1 }); gsap.from(text(), { yPercent: 115, duration: .9, ease: 'expo.out', stagger: .06, delay: .3 }); gsap.fromTo(pose, { s: .8, o: 0, r: 8 }, { s: 1, o: 1, r: 0, duration: 1.1, ease: 'power3.out', delay: .15 }); gsap.from('#panel', { x: 40, opacity: 0, duration: .9, ease: 'expo.out', delay: .5, clearProps: 'all' }); }
  show = { go, step, stage, get now() { return now; }, get busy() { return busy; } };
  leave.push(() => { alive = false; show = null; clearTimeout(auto); gsap.ticker.remove(frame); L.forEach(([a, b]) => removeEventListener(a, b)); ios.forEach(o => o.disconnect()); stage.gl?.getExtension('WEBGL_lose_context')?.loseContext(); $('#mbuy').classList.remove('on'); $('#mbuy').inert = true; });
}

/* ---------- movement while scrolling ---------- */
let mctx = null;
function motion() {
  mctx?.revert(); if (calm) return; mctx = gsap.context(() => {
    gsap.set('.rev', { opacity: 0 }); ScrollTrigger.batch('.rev', { start: 'top 88%', once: true, onEnter: e => gsap.fromTo(e, { y: 50, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: .08 }) });
    gsap.set('main .card', { opacity: 0 }); ScrollTrigger.batch('main .card', { start: 'top 92%', once: true, onEnter: e => gsap.fromTo(e, { y: 110, rotation: i => i % 2 ? 3 : -3, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.1, ease: 'expo.out', stagger: .1, clearProps: 'transform' }) });
    const s = (t, v) => $(t) && gsap.to(t, { ...v, ease: 'none', scrollTrigger: { trigger: '#art', start: 'top bottom', end: 'bottom top', scrub: true } }); s('.a1', { yPercent: -14, rotation: -4 }); s('.a2', { yPercent: -28, rotation: 5 }); s('.art>b', { yPercent: 18 });
    if ($('#hero') && innerWidth > 900) gsap.to('.hero-in', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '#hero', start: 'top top', end: 'bottom top', scrub: true } });
    const tk = $('.tick>div'); if (tk) { const a = gsap.to(tk, { xPercent: -50, duration: 36, ease: 'none', repeat: -1 }); ScrollTrigger.create({ trigger: tk, onUpdate: x => { a.timeScale(1 + Math.min(5, Math.abs(x.getVelocity()) / 500)); gsap.to(a, { timeScale: 1, duration: .8, overwrite: true }); } }); }
    gsap.fromTo('#mega span', { yPercent: 110 }, { yPercent: 0, duration: 1.2, ease: 'back.out(1.5)', stagger: .07, scrollTrigger: { trigger: '#mega', start: 'top 92%' } });
  }); ScrollTrigger.refresh();
}

/* ---------- lookbook, forms ---------- */
let ph = 0; const openPh = i => { ph = (i + PHOTOS.length) % PHOTOS.length; $('#boxImg').src = `media/${PHOTOS[ph][0]}.jpg`; $('#boxImg').alt = PHOTOS[ph][1]; if (!$('#box').open) $('#box').showModal(); };
$('#boxX').onclick = () => $('#box').close(); $('#boxP').onclick = () => openPh(ph - 1); $('#boxN').onclick = () => openPh(ph + 1); $('#box').onclick = e => { if (e.target.id === 'box') $('#box').close(); }; $('#box').onkeydown = e => { if (e.key === 'ArrowRight') openPh(ph + 1); if (e.key === 'ArrowLeft') openPh(ph - 1); };
function check(f) { let bad = null; $$('[required]', f).forEach(i => { const no = (i.type === 'checkbox' && !i.checked) || !i.value.trim() || (i.type === 'tel' && i.value.replace(/\D/g, '').length < 10); i.setAttribute('aria-invalid', no); if (no && !bad) bad = i; }); if (bad) { $('.msg', f).textContent = bad.type === 'tel' ? 'Please enter a full phone number.' : bad.type === 'checkbox' ? 'Please confirm your age for the cocktails.' : 'Please fill in the marked fields.'; bad.focus(); } return !bad; }
addEventListener('input', e => e.target.getAttribute('aria-invalid') === 'true' && e.target.removeAttribute('aria-invalid'));
const day = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
function homeExtras() {
  const st = $('#strip'), upd = () => { const w = st.children[1].offsetLeft - st.children[0].offsetLeft, end = st.scrollLeft + st.clientWidth >= st.scrollWidth - 4; $('#gN').textContent = String(end ? PHOTOS.length : Math.round(st.scrollLeft / w) + 1).padStart(2, '0'); $('#gP').disabled = st.scrollLeft < 8; $('#gF').disabled = end; };
  st.onscroll = upd; upd(); const mv = d => st.scrollBy({ left: d * st.children[0].offsetWidth * 1.1, behavior: calm ? 'auto' : 'smooth' }); $('#gP').onclick = () => mv(-1); $('#gF').onclick = () => mv(1); $$('[data-ph]').forEach(b => b.onclick = () => openPh(+b.dataset.ph));
  const f = $('#tableForm'); $('#f-date').min = $('#f-date').value = day(new Date()); let n = 3; $$('[data-p]', f).forEach(b => b.onclick = () => $('#pc').textContent = n = Math.min(6, Math.max(1, n + +b.dataset.p)));
  f.onsubmit = e => { e.preventDefault(); if (!check(f)) return; const v = Object.fromEntries(new FormData(f)), t = document.createElement('div'); t.className = 'ticket won'; t.innerHTML = '<p class="lb">Sample booking</p><h3></h3><p class="w1"></p><p class="w2"></p><hr><p>This is a demo, so nothing was sent.</p><button class="ghost big">Book another</button>'; $('h3', t).textContent = `See you, ${v.name.trim().split(' ')[0]}.`; $('.w1', t).textContent = `${new Date(v.date + 'T12:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${v.time}`; $('.w2', t).textContent = `${n} ${n === 1 ? 'guest' : 'guests'} at your table`; f.replaceWith(t); $('button', t).onclick = () => { f.reset(); $('#f-date').value = day(new Date()); $('.msg', f).textContent = ''; t.replaceWith(f); }; if (!calm) gsap.from(t, { rotation: 4, y: 40, opacity: 0, duration: .9, ease: 'back.out(1.6)' }); };
}

/* ---------- moving between pages ---------- */
let page = null;
function route() {
  const h = location.hash.slice(1) || 'home', inHome = ['home', 'story', 'table', 'lookbook', 'how', 'menu', 'main'].includes(h), d = h.startsWith('item-') && by(h.slice(5)), to = inHome ? 'home' : d ? h : PAGES[h] ? h : 'home';
  /* a page that was just built jumps straight to its section: its height is still settling, which would cut a smooth scroll short */
  const built = to !== page; closeSheet(); if (built) {
    leave.splice(0).forEach(f => f()); mctx?.revert(); mctx = null; page = to; $('#main').innerHTML = d ? PAGES.item(d) : PAGES[to](); document.body.dataset.page = d ? 'item' : to; const c = d || ITEMS[0]; if (to !== 'home') gsap.set(root, { '--bg': c.bg, '--glow': c.glow, '--accent': ITEMS[0].accent, '--ink': c.ink });
    if (to === 'home') { hero(); homeExtras(); } else if (d) itemPage(d); else if (to === 'shop') shopPage(); else if (to === 'bag') bagPage(); else if (to === 'checkout') outPage(); else if (to === 'track') trackPage();
    $$('[data-nav]').forEach(a => a.toggleAttribute('aria-current', a.dataset.nav === (d ? 'shop' : to))); motion(); if (!inHome || h === 'home') scrollTo(0, 0);
  } else if (h === 'home') scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  if (inHome && h !== 'home' && h !== 'main') { const jump = b => $('#' + h)?.scrollIntoView({ behavior: b }); if (built) { ScrollTrigger.refresh(); jump('instant'); } else requestAnimationFrame(() => jump(calm ? 'auto' : 'smooth')); } solid();
}
function itemPage(d) { wire($('#opts'), () => d, fresh()); $$('[data-s]').forEach(b => b.onclick = () => { $$('[data-s]').forEach(x => x.setAttribute('aria-pressed', x === b)); const i = $('#shot img'); i.src = 'media/' + b.dataset.s; $('#shot').classList.toggle('cut', b.dataset.s.endsWith('webp')); if (!calm) gsap.fromTo(i, { scale: 1.08, opacity: .3 }, { scale: 1, opacity: 1, duration: .7, ease: 'expo.out' }); }); }
function shopPage() { $$('[data-f]').forEach(b => b.onclick = () => { $$('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b)); $('#shopGrid').innerHTML = ITEMS.filter(d => b.dataset.f === 'All' || d.kind === b.dataset.f).map(card).join(''); if (!calm) gsap.from('#shopGrid .card', { y: 50, opacity: 0, duration: .7, ease: 'expo.out', stagger: .06, clearProps: 'all' }); }); }
const redraw = () => { page = null; route(); };
function bagPage() { const l = $('#lines'); if (l) l.onclick = e => { const b = e.target.closest('[data-l]'); if (!b) return; const i = +b.dataset.l; bag[i].qty = Math.min(20, bag[i].qty + +b.dataset.d); if (bag[i].qty < 1) bag.splice(i, 1); saveBag(); if (!bag.length) return redraw(); l.innerHTML = lines(true); $('.sums').outerHTML = sums(); }; }
function outPage() { const f = $('#outForm'); if (!f) return; f.onchange = () => { const pick = f.way.value === 'Pickup'; $('#c-addr').required = !pick; $('#c-addr').closest('label').hidden = pick; }; f.onsubmit = e => { e.preventDefault(); if (!check(f)) return; store.set('order', { no: 'TGY-' + Math.floor(rnd(1000, 9999)), at: Date.now(), tail: $('#c-phone').value.replace(/\D/g, '').slice(-4) }); bag = []; saveBag(); location.hash = 'done'; }; }
function trackPage() { const f = $('#trkForm'); f.onsubmit = e => { e.preventDefault(); if (!check(f)) return; const o = store.get('order', null), ok = o && $('#t-no').value.trim().toUpperCase() === o.no && $('#t-phone').value.replace(/\D/g, '').slice(-4) === o.tail; $('.msg', f).textContent = ok ? 'Found it. The stages move along quickly in this demo.' : 'No sample order matches that number and phone.'; if (ok) $('#trkOut').innerHTML = stages(o); }; }
const solid = () => { const by = $('.by').offsetHeight; $('#nav').style.setProperty('--gap', Math.max(0, by - scrollY) + 'px'); $('#nav').classList.toggle('solid', page !== 'home' || scrollY > (innerWidth > 820 ? innerHeight * .8 : 30)); };
const closeSheet = () => { $('#sheet').classList.remove('on'); $('#sheet').inert = true; $('#burger').setAttribute('aria-expanded', false); document.body.classList.remove('lock'); };
$('#burger').onclick = () => { if ($('#sheet').classList.contains('on')) return closeSheet(); $('#sheet').classList.add('on'); $('#sheet').inert = false; $('#burger').setAttribute('aria-expanded', true); document.body.classList.add('lock'); };
$('#sheetRow').innerHTML = ITEMS.map(d => `<a href="#item-${d.id}" style="${vars(d)}"><img src="media/hero-${d.id}-s.webp" alt="" loading="lazy"><b>${d.name}</b><span>${peso(d.price)}</span></a>`).join('');
$('#sheet').onclick = e => { if (e.target.closest('a')) closeSheet(); }; addEventListener('keydown', e => { if (e.key === 'Escape') closeSheet(); });
addEventListener('click', e => { const a = e.target.closest('a[href^="#"]'); if (a && a.hash === location.hash) route(); });
$('#toTop').onclick = () => scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
{ const h = +new Date().toLocaleString('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Asia/Manila' }), on = h >= 16; $('#openNow').textContent = on ? 'Open now, until midnight' : 'Closed, opens 4 PM'; $('#openNow').classList.toggle('on', on); }
addEventListener('scroll', solid, { passive: true }); addEventListener('hashchange', route); saveBag(); route(); addEventListener('load', () => ScrollTrigger.refresh());
let lastH = 0, rfT; new ResizeObserver(() => { const h = document.body.offsetHeight; if (Math.abs(h - lastH) < 4) return; lastH = h; clearTimeout(rfT); rfT = setTimeout(() => ScrollTrigger.refresh(), 200); }).observe(document.body);
