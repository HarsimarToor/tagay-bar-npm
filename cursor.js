/* The cursor. A small glossy drop in the colour of the drink that stretches when it moves fast.
   Over buttons it becomes a ring of frosted glass, over a drink it says Drag, over a card it says View,
   and over the small round pictures it grows until the name of the drink fits inside.
   Only for a mouse or trackpad: phones never see it, and text fields keep the normal cursor. */
if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const el = document.createElement('div'); el.className = 'cursor'; el.setAttribute('aria-hidden', 'true'); el.innerHTML = '<i><b></b></i><span></span>'; document.body.append(el);
  const shape = el.firstChild, drop = shape.firstChild, word = el.lastChild, soft = matchMedia('(prefers-reduced-motion: reduce)');
  const c = { x: 0, y: 0, vx: 0, vy: 0, size: 12, on: 0, press: 1, angle: 0, pull: 0 }; let tx = 0, ty = 0, seen = false, down = false, goal = 12, text = '', under = null, last = 0, beat = 0;
  const say = t => { if (t === text) return; text = t; if (t) word.textContent = t; };
  function look(e) {
    under = e; const at = s => e?.closest?.(s), field = at('input:not([type=checkbox],[type=radio]),select,textarea'); el.classList.toggle('field', !!field);
    const thumb = at('.thumbs button'), light = !!at('.cream,.white,.sheet2') && !at('.card,.shot,.mini,.pill,.dark'); el.classList.toggle('light', light);
    const turn = at('#prev,#next');
    if (turn) { say(turn.id === 'next' ? 'Next' : 'Back'); goal = 76; }
    else if (thumb) { say(thumb.getAttribute('aria-label')); goal = Math.max(112, word.offsetWidth + 34); }
    else if (at('button,label,summary,.pill,.ghost,.dark,nav a') && !at('.strip')) { say(''); goal = 42; }
    else if (at('.glass')) { say('Drag'); goal = 76; }
    else if (at('.card')) { say('View'); goal = 72; }
    else if (at('.strip button')) { say('Open'); goal = 72; }
    else if (at('a')) { say(''); goal = 42; }
    else { say(''); goal = 12; }
  }
  addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; tx = e.clientX; ty = e.clientY; if (!seen) { seen = true; c.x = tx; c.y = ty; document.documentElement.classList.add('own-cursor'); } if (e.target !== under) look(e.target); }, { passive: true });
  addEventListener('pointerdown', () => down = true); addEventListener('pointerup', () => { down = false; setTimeout(() => seen && look(document.elementFromPoint(tx, ty)), 60); }); addEventListener('pointercancel', () => down = false);
  document.documentElement.addEventListener('pointerleave', () => { seen = false; document.documentElement.classList.remove('own-cursor'); });
  /* an open photo sits above the whole page, so the cursor moves in with it */
  const box = document.getElementById('box'); new MutationObserver(() => (box.open ? box : document.body).append(el)).observe(box, { attributeFilter: ['open'] });
  requestAnimationFrame(function tick(now) {
    requestAnimationFrame(tick); if (seen && ++beat % 10 === 0) look(document.elementFromPoint(tx, ty));   // the page can change under a cursor that is not moving
    const dt = Math.min(now - last, 50) / 1000 || .016; last = now; const ease = r => 1 - Math.exp(-dt * r), k = soft.matches && document.documentElement.classList.contains('calm') ? 1 : ease(22);
    const ox = c.x, oy = c.y; c.x += (tx - c.x) * k; c.y += (ty - c.y) * k; c.vx += ((c.x - ox) / dt - c.vx) * ease(26); c.vy += ((c.y - oy) / dt - c.vy) * ease(26);
    const v = k === 1 ? 0 : Math.hypot(c.vx, c.vy); if (v > 40) c.angle = Math.atan2(c.vy, c.vx);
    c.pull += (Math.min(v / 1700, 1) - c.pull) * ease(20); c.size += (goal - c.size) * ease(13); c.press += ((down ? .82 : 1) - c.press) * ease(20); c.on += ((seen ? 1 : 0) - c.on) * ease(14);
    const long = 1 + c.pull * .55, thin = 1 - c.pull * .50, dot = 1 - Math.min(1, Math.max(0, (c.size - 14) / 16)), solid = Math.max(dot, Math.min(1, Math.max(0, (c.pull - .28) / .3)));
    el.style.transform = `translate3d(${c.x}px,${c.y}px,0)`; el.style.opacity = c.on; const s = c.size * c.press;
    shape.style.width = s * long + 'px'; shape.style.height = s * thin + 'px'; shape.style.transform = `translate(-50%,-50%) rotate(${c.angle}rad)`; drop.style.opacity = solid; word.style.opacity = text && c.size > goal * .7 ? 1 : 0;
  });
}
