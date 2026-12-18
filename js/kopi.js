(() => {
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const root = document.documentElement;
  const celu = matchMedia('(max-width: 899px)').matches;

  /* ---------- hora real de Buenos Aires ---------- */
  const ahoraBA = () => {
    const p = new Intl.DateTimeFormat('es-AR', { timeZone: 'America/Argentina/Buenos_Aires', hour: '2-digit', minute: '2-digit', hour12: false, weekday: 'short' }).formatToParts(new Date());
    const g = (t) => p.find((x) => x.type === t)?.value;
    return { min: +g('hour') * 60 + +g('minute'), dia: g('weekday') };
  };
  const { min: ahora, dia } = ahoraBA();
  const finde = /sáb|dom/i.test(dia || '');
  const abre = finde ? 8 * 60 : 7 * 60 + 30, cierra = 20 * 60 + 30;
  const abierto = ahora >= abre && ahora < cierra;
  $$('[data-estado]').forEach((el) => {
    el.textContent = abierto ? 'Abierto ahora · cierra 20:30 hs' : `Cerrado ahora · abrimos ${finde ? '8:00' : '7:30'} hs`;
    el.parentElement.classList.toggle('cerrado', !abierto);
  });

  /* ---------- intro ---------- */
  const empezar = () => {
    root.classList.remove('con-intro');
    document.body.classList.add('listo');
    arrancarHero();
  };
  if (root.classList.contains('con-intro')) {
    const intro = $('#intro');
    const heroImg = $(root.dataset.hero === 'b' ? '.hero-b img' : '.ha-fotos img.on');
    const espera = Promise.race([
      Promise.all([document.fonts.ready, heroImg && !heroImg.complete ? new Promise((r) => { heroImg.onload = heroImg.onerror = r; }) : 0]),
      new Promise((r) => setTimeout(r, 2600)),
    ]);
    const minimo = new Promise((r) => setTimeout(r, root.dataset.hero === 'b' ? 900 : celu ? 1150 : 1500));
    Promise.all([espera, minimo]).then(() => {
      if (root.dataset.hero === 'b') return viajeB(intro);
      intro.classList.add('sale');
      document.body.classList.add('listo');
      setTimeout(() => { root.classList.remove('con-intro'); arrancarHero(); }, celu ? 520 : 650);
    });
  } else {
    document.body.classList.add('listo');
    arrancarHero();
  }


  /* ---------- Hero B: el logo de la intro viaja a la tarjeta, la crema se encoge y las fotos entran desde el centro ---------- */
  function viajeB(intro) {
    const dur = celu ? 950 : 1150, ease = 'cubic-bezier(.7,0,.2,1)';
    const lgI = intro.querySelector('.intro-logo'), fiI = intro.querySelector('.intro-firma');
    const lgH = document.querySelector('.hb-logo'), fiH = document.querySelector('.hb-menu'), card = document.querySelector('.hb-card');
    intro.classList.add('viaja');
    const a = lgI.getBoundingClientRect(), b = lgH.getBoundingClientRect(), c = card.getBoundingClientRect();
    const W = innerWidth, H = innerHeight;
    // 1. el logo viaja y se achica hasta su lugar
    lgI.style.transformOrigin = '0 0'; fiI.style.transformOrigin = '0 0';
    lgI.animate([{ transform: 'none' }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px) scale(${b.width / a.width})` }], { duration: dur, easing: ease, fill: 'forwards' });
    // 2. la firma se va hacia "all day menú" y se cruza
    const fa = fiI.getBoundingClientRect(), fb = fiH.getBoundingClientRect();
    fiI.animate([{ transform: 'rotate(-4deg)', opacity: 1 }, { transform: `translate(${fb.left - fa.left}px, ${fb.top - fa.top}px) rotate(-4deg) scale(${fb.width / Math.max(fa.width, 1)})`, opacity: 0 }], { duration: dur * .8, easing: ease, fill: 'forwards' });
    // 3. la crema de la intro se encoge hasta ser la tarjeta
    const ins = `inset(${c.top}px ${W - c.right}px ${H - c.bottom}px ${c.left}px round 26px)`;
    intro.animate([{ clipPath: 'inset(0px 0px 0px 0px round 0px)' }, { clipPath: ins }], { duration: dur, easing: ease, fill: 'forwards' });
    // 4. las fotos salen de atrás de la tarjeta, de la más cercana a la más lejana
    const cx = c.left + c.width / 2, cy = c.top + c.height / 2;
    const tiles = [...document.querySelectorAll('.hb-t')].filter((t) => getComputedStyle(t).display !== 'none');
    const datos = tiles.map((t) => { const r = t.getBoundingClientRect(); const dx = cx - (r.left + r.width / 2), dy = cy - (r.top + r.height / 2); return { t, dx, dy, d: Math.hypot(dx, dy) }; }).sort((p, q) => p.d - q.d);
    datos.forEach(({ t, dx, dy }, k) => {
      t.animate([{ transform: `translate(${dx * .55}px, ${dy * .55}px) scale(.55) rotate(${(k % 2 ? 1 : -1) * 6}deg)` }, { transform: 'none' }], { duration: dur * .9, delay: dur * .35 + k * 55, easing: 'cubic-bezier(.2,.8,.2,1.06)', fill: 'backwards' });
    });
    document.body.classList.add('listo');
    setTimeout(() => {
      root.classList.remove('con-intro');
      intro.getAnimations().forEach((x) => x.cancel());
      arrancarHero();
    }, dur + 30);
  }

  /* ---------- hero A: las fotos cambian solas con la costura ---------- */
  let heroArrancado = false;
  function arrancarHero() {
    if (heroArrancado) return; heroArrancado = true;
    const rota = $('[data-rota]');
    if (rota && root.dataset.hero === 'a') {
      const imgs = $$('img', rota); let i = 0;
      const cap = $('[data-cap-txt]');
      setInterval(() => {
        if (document.hidden) return;
        const prev = imgs[i]; i = (i + 1) % imgs.length; const sig = imgs[i];
        const go = () => {
          sig.classList.add('entra');
          cap.textContent = sig.dataset.cap;
          setTimeout(() => { prev.classList.remove('on'); sig.classList.remove('entra'); sig.classList.add('on'); }, 1150);
        };
        sig.complete ? go() : (sig.onload = go);
      }, 4600);
    }
    if (root.dataset.hero === 'b') {
      const tiles = $$('.hb-t').filter((t) => getComputedStyle(t).display !== 'none');
      tiles.forEach((t, k) => t.style.setProperty('--i', k));
      const pool = ['f042', 'f020', 'f017', 'f004', 'f041', 'f006', 'f011', 'f013', 'f035', 'f047', 'f053', 'f032', 'f029', 'f012', 'f002', 'f015'];
      let n = 0;
      setInterval(() => {
        if (document.hidden) return;
        const t = tiles[(n * 3) % tiles.length]; n++;
        const usadas = tiles.map((x) => x.querySelector('img').src);
        const libre = pool.find((p) => !usadas.some((u) => u.includes(p)));
        if (!libre) return;
        const img = new Image(); img.width = 420; img.height = 525; img.src = `img/${libre}-420.webp`; img.alt = '';
        img.onload = () => {
          const old = t.querySelector('img');
          img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:cover';
          t.style.position = 'relative'; img.classList.add('cambia'); t.append(img);
          setTimeout(() => { old.remove(); img.classList.remove('cambia'); img.style.position = ''; }, 1050);
        };
      }, 2400);
    }
  }

  /* ---------- entradas al hacer scroll ---------- */
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { const t = e.target; t.classList.add('visto'); io.unobserve(t); t.addEventListener('animationend', () => t.classList.add('listo-rv'), { once: true }); setTimeout(() => t.classList.add('listo-rv'), 950); } }), { threshold: 0.01, rootMargin: '0px 0px 12% 0px' });
  $$('.rv, .rv-t, .rv-img').forEach((el) => io.observe(el));

  /* ---------- WOW: Tu día en Kopi ---------- */
  const M = [
    { h: '07:30', t: 7.5 * 60, m: 'abrimos', n: 'Flat White', p: '$6.700', d: 'El primero del día: espresso doble y leche texturizada. Con leche de almendras casera de Kopi si querés.', f: 'f037', cielo: '#FCF4E9', tinta: '#5C3D2C', acento: '#6E6F3B' },
    { h: '09:30', t: 9.5 * 60, m: 'desayuno', n: 'Avocado Toast', p: '$18.900', d: 'Pan de masa madre, mousse de palta, láminas de palta, tomates cherry confitados y huevo poché.', f: 'f042', cielo: '#F6E6CB', tinta: '#5C3D2C', acento: '#6E6F3B' },
    { h: '11:30', t: 11.5 * 60, m: 'brunch', n: 'Huevos Completos', p: '$17.500', d: 'Pan de masa madre, palta, huevos revueltos, tomates cherry confitados, dip de queso crema y oliva.', f: 'f035', cielo: '#F0CF8F', tinta: '#4A2F21', acento: '#55562C' },
    { h: '13:30', t: 13.5 * 60, m: 'almuerzo', n: 'Trucha Bowl Buenos Aires', p: '$22.000', d: 'Trucha ahumada, palta, arroz yamaní, rúcula, pepino y cebolla pickle, con nuestra salsa de yoghurt.', f: 'f004', cielo: '#C9C7A0', tinta: '#3F2A1E', acento: '#4B4C25' },
    { h: '17:00', t: 17 * 60, m: 'merienda', n: 'Roll de Pistacho', p: '$13.900', d: 'Estilo New York, cremoso y full pistacho. Pedilo con un pistacho latte y no hay vuelta atrás.', f: 'f017', cielo: '#6E6F3B', tinta: '#FCF4E9', acento: '#F3E4CC' },
    { h: '19:30', t: 19.5 * 60, m: 'antes de cerrar', n: 'Sandwich Melt', p: '$22.000', d: 'Carne desmechada, pan brioche, mix de quesos y mostaza dijon. Para irse con algo rico.', f: 'f011', cielo: '#5C3D2C', tinta: '#FCF4E9', acento: '#E9C98F' },
  ];
  const sec = $('.dia'), esc = $('[data-dia]'), svg = $('.dia-arco'), sol = $('.sol'), hecho = $('.arco-hecho');
  const card = $('.dia-card'), img = $('.dc-img');
  const C = { x: 500, y: 500, r: 440 };
  const angDe = (k) => Math.PI - (k / (M.length - 1)) * Math.PI; // 180° → 0°
  const pt = (a, r = C.r) => ({ x: C.x + r * Math.cos(a), y: C.y - r * Math.sin(a) });
  // marcas
  const g = $('.marcas');
  const NS = 'http://www.w3.org/2000/svg';
  M.forEach((m, k) => {
    const a = angDe(k), p = pt(a), extremo = k === 0 || k === M.length - 1, q = extremo ? { x: p.x, y: p.y + (celu ? 74 : 56) } : pt(a, C.r + (celu ? 66 : 50));
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', p.x); c.setAttribute('cy', p.y); c.setAttribute('r', 6); g.append(c);
    const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', q.x); tx.setAttribute('y', q.y + 10); tx.setAttribute('text-anchor', 'middle'); tx.textContent = m.h; tx.dataset.k = k; g.append(tx);
    const hit = document.createElementNS(NS, 'circle'); hit.setAttribute('class', 'hit'); hit.setAttribute('cx', p.x); hit.setAttribute('cy', p.y); hit.setAttribute('r', 46); hit.dataset.k = k; g.append(hit);
  });
  // precarga de fotos del WOW
  M.forEach((m) => { const i = new Image(); i.src = `img/${m.f}-720.webp`; });

  let actual = -1, angulo = Math.PI;
  const ponerSol = (a) => {
    angulo = a;
    const p = pt(a);
    sol.style.setProperty('--x', p.x + 'px'); sol.style.setProperty('--y', p.y + 'px');
    sol.setAttribute('transform', `translate(${p.x} ${p.y})`);
    hecho.style.strokeDashoffset = 1 - (Math.PI - a) / Math.PI;
  };
  const elegir = (k, animar = true) => {
    if (k === actual) return;
    actual = k; const m = M[k];
    sec.style.setProperty('--cielo', m.cielo); sec.style.setProperty('--tinta', m.tinta); sec.style.setProperty('--acento', m.acento);
    sec.style.setProperty('--arco', m.tinta === '#FCF4E9' ? 'rgba(252,244,233,.35)' : 'rgba(92,61,44,.25)');
    $('[data-hora]').textContent = m.h; $('[data-momento]').textContent = m.m;
    $('[data-nombre]').textContent = m.n; $('[data-desc]').textContent = m.d; $('[data-precio]').textContent = m.p;
    $$('.marcas text').forEach((t) => t.classList.toggle('on', +t.dataset.k === k));
    sol.setAttribute('aria-valuenow', k); sol.setAttribute('aria-valuetext', `${m.h}, ${m.m}`);
    const nuevo = `img/${m.f}-720.webp`;
    if (animar) {
      img.classList.remove('cambia'); void img.offsetWidth;
      img.src = nuevo; img.alt = m.n; img.classList.add('cambia');
      card.classList.remove('salta'); void card.offsetWidth; card.classList.add('salta');
    } else { img.src = nuevo; img.alt = m.n; }
  };
  // hora inicial: la de ahora (si está cerrado, la apertura)
  let ini = 0;
  if (abierto) M.forEach((m, k) => { if (ahora >= m.t - 60) ini = k; });
  $('[data-ahora]').textContent = abierto ? `En Buenos Aires son las ${String(Math.floor(ahora / 60)).padStart(2, '0')}:${String(ahora % 60).padStart(2, '0')}: esto es lo que se está pidiendo.` : `Ahora estamos cerrados. Mañana abrimos a las ${finde ? '8:00' : '7:30'} hs con esto:`;
  ponerSol(angDe(ini)); elegir(ini, false);

  // arrastre (dedo y mouse) sobre todo el arco
  const aAng = (e) => {
    const r = svg.getBoundingClientRect(); const s = 1000 / r.width;
    const x = (e.clientX - r.left) * s - C.x, y = C.y - (e.clientY - r.top) * s;
    let a = Math.atan2(Math.max(y, -40), x); if (a < 0) a = x < 0 ? Math.PI : 0;
    return Math.min(Math.PI, Math.max(0, a));
  };
  const cercano = (a) => Math.round(((Math.PI - a) / Math.PI) * (M.length - 1));
  let arrastrando = false;
  svg.addEventListener('pointerdown', (e) => {
    const k = e.target.dataset?.k;
    if (k !== undefined) { const kk = +k; animarA(angDe(kk)); elegir(kk); return; }
    arrastrando = true; svg.setPointerCapture(e.pointerId); sol.classList.remove('invita');
    const a = aAng(e); ponerSol(a); elegir(cercano(a));
  });
  svg.addEventListener('pointermove', (e) => { if (!arrastrando) return; const a = aAng(e); ponerSol(a); elegir(cercano(a)); });
  const soltar = () => { if (!arrastrando) return; arrastrando = false; animarA(angDe(actual)); };
  svg.addEventListener('pointerup', soltar); svg.addEventListener('pointercancel', soltar);
  let raf;
  function animarA(dest) {
    cancelAnimationFrame(raf); const desde = angulo, t0 = performance.now();
    const paso = (t) => { const u = Math.min(1, (t - t0) / 380), e = 1 - Math.pow(1 - u, 3); ponerSol(desde + (dest - desde) * e); if (u < 1) raf = requestAnimationFrame(paso); };
    raf = requestAnimationFrame(paso);
  }
  sol.addEventListener('keydown', (e) => {
    const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (!d) return;
    e.preventDefault(); const k = Math.min(M.length - 1, Math.max(0, actual + d)); animarA(angDe(k)); elegir(k);
  });
  // invitación al entrar en pantalla
  new IntersectionObserver((es, o) => es.forEach((x) => { if (x.isIntersecting) { sol.classList.add('invita'); o.disconnect(); } }), { threshold: 0.5 }).observe(esc);

  // "+" del WOW: suma al carrito del kit
  const IDS = ['flat-white', 'avocado-toast', 'huevos-completos', 'trucha-bowl', 'roll-pistacho', 'sandwich-melt'];
  const mas = $('[data-sumar]'), badge = $('.mas-n'); const cuenta = {};
  mas.addEventListener('click', () => {
    const id = IDS[actual]; const kit = window.kopiKit;
    if (kit) kit.carrito.agregar(id, 1, { origen: mas });
    cuenta[id] = (cuenta[id] || 0) + 1;
    badge.hidden = false; badge.textContent = cuenta[id];
    mas.animate([{ transform: 'scale(.85)' }, { transform: 'scale(1.08)' }, { transform: 'none' }], { duration: 380, easing: 'ease-out' });
  });
  const pintarBadgeWow = () => { const n = cuenta[IDS[actual]]; badge.hidden = !n; if (n) badge.textContent = n; };
  sol.addEventListener('keyup', pintarBadgeWow); svg.addEventListener('pointerup', () => setTimeout(pintarBadgeWow, 50));

  /* ---------- la píldora del panel se esconde en la portada y en el WOW (celu) ---------- */
  const vis = new Set();
  const ioPill = new IntersectionObserver((es) => { es.forEach((e) => e.isIntersecting ? vis.add(e.target) : vis.delete(e.target)); document.body.classList.toggle('pill-oculta', vis.size > 0); }, { threshold: 0.2 });
  ['.hero-b', '#dia'].forEach((s) => { const el = $(s); if (el) ioPill.observe(el); });

  /* ---------- barra: aparece al pasar la portada ---------- */
  const barra = $('.barra'), hero = $('.hero-b');
  new IntersectionObserver(([e]) => barra.classList.toggle('on', !e.isIntersecting), { threshold: 0.08 }).observe(hero);
  // menú a pantalla completa
  const menu = $('#menu'), bMenu = $('.barra-menu');
  const cerrarMenu = () => { menu.hidden = true; bMenu.setAttribute('aria-expanded', 'false'); document.body.style.overflow = ''; };
  bMenu.addEventListener('click', () => { menu.hidden = false; bMenu.setAttribute('aria-expanded', 'true'); document.body.style.overflow = 'hidden'; $('.menu-x').focus(); });
  $('.menu-x').addEventListener('click', cerrarMenu);
  $$('#menu a').forEach((a) => a.addEventListener('click', cerrarMenu));
  addEventListener('keydown', (e) => { if (e.key === 'Escape') { if (!menu.hidden) cerrarMenu(); cerrarVisor(); } });

  /* ---------- carta: foto al pasar el mouse (desktop) y visor con un toque (celu) ---------- */
  const caja = $('.carta-foto'), cImg = caja?.querySelector('img'), cCap = caja?.querySelector('figcaption');
  let fotoActual = '';
  const ponerFoto = (src, nombre) => {
    if (!caja || !src || src === fotoActual) return; fotoActual = src;
    const pre = new Image(); pre.src = src;
    pre.onload = () => { cImg.classList.remove('cambia'); void cImg.offsetWidth; cImg.src = src; cImg.alt = nombre; cImg.classList.add('cambia'); cCap.textContent = nombre; cImg.addEventListener('animationend', () => cImg.classList.remove('cambia'), { once: true }); };
  };
  let rafC;
  document.addEventListener('pointerover', (e) => {
    const it = e.target.closest?.('.kp-item'); if (!it || !matchMedia('(hover: hover) and (min-width: 1000px)').matches) return;
    cancelAnimationFrame(rafC);
    rafC = requestAnimationFrame(() => { const b = it.querySelector('.kp-ver'); if (b) ponerFoto(b.dataset.foto, it.querySelector('.kp-n')?.childNodes[0]?.textContent?.trim() || ''); });
  });
  document.addEventListener('kit:carta', () => {
    const primera = document.querySelector('.carta .kp-item .kp-ver');
    if (primera && caja) { fotoActual = ''; ponerFoto(primera.dataset.foto, primera.closest('.kp-item').querySelector('.kp-n')?.childNodes[0]?.textContent?.trim() || ''); }
  });
  /* ---------- carta en hojas de alto fijo (nunca un listado eterno) ---------- */
  const porHoja = () => (matchMedia('(min-width: 1000px)').matches ? 6 : 3);
  const hojaDe = {};
  function paginar(panel) {
    if (!panel || panel.hidden) return;
    const per = porHoja();
    if (panel.__per === per) return medir(panel);
    const items = [...panel.querySelectorAll('.kit-item')];
    panel.querySelectorAll('.kp-hoja').forEach((n) => n.replaceWith(...n.children));
    panel.querySelectorAll('.kp-hojas, .kp-pager').forEach((n) => n.remove());
    panel.__per = per;
    if (items.length <= per) { panel.__hojas = null; return; }
    const caja = document.createElement('div'); caja.className = 'kp-hojas';
    const hojas = [];
    for (let i = 0; i < items.length; i += per) { const h = document.createElement('div'); h.className = 'kp-hoja'; items.slice(i, i + per).forEach((it) => h.append(it)); hojas.push(h); caja.append(h); }
    const nav = document.createElement('nav'); nav.className = 'kp-pager'; nav.setAttribute('aria-label', 'Páginas de la sección');
    nav.innerHTML = '<button type="button" data-p="-1">← Anterior</button><span aria-live="polite"></span><button type="button" data-p="1">Siguiente →</button>';
    panel.append(caja, nav);
    panel.__hojas = hojas;
    const cat = items[0]?.dataset.cat;
    nav.addEventListener('click', (e) => {
      const b = e.target.closest('button'); if (!b) return;
      ir(panel, (panel.__i || 0) + Number(b.dataset.p), cat);
      const top = $('#carta .kit-tabs')?.getBoundingClientRect().top ?? 0;
      if (top < 0) $('#carta .carta-lista').scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
    ir(panel, hojaDe[cat] || 0, cat, true);
    medir(panel);
  }
  function ir(panel, i, cat, sinAnim) {
    const hs = panel.__hojas; if (!hs) return;
    i = Math.max(0, Math.min(hs.length - 1, i)); panel.__i = i; if (cat) hojaDe[cat] = i;
    hs.forEach((h, k) => { h.hidden = k !== i; if (k === i && !sinAnim) h.animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 380, easing: 'ease-out' }); });
    const nav = panel.querySelector('.kp-pager');
    nav.querySelector('span').textContent = `${i + 1} / ${hs.length}`;
    nav.querySelector('[data-p="-1"]').disabled = i === 0; nav.querySelector('[data-p="1"]').disabled = i === hs.length - 1;
  }
  function medir(panel) {
    const hs = panel.__hojas, caja = panel.querySelector('.kp-hojas'); if (!hs || !caja) return;
    caja.style.minHeight = ''; const vis = panel.__i || 0; let max = 0;
    hs.forEach((h) => { h.hidden = false; }); hs.forEach((h) => { max = Math.max(max, h.offsetHeight); });
    hs.forEach((h, k) => { h.hidden = k !== vis; });
    caja.style.minHeight = max + 'px';
  }
  const paginarVisible = () => document.querySelectorAll('#carta .kit-carta__panel').forEach((p) => { if (!p.hidden) paginar(p); });
  document.addEventListener('kit:carta', (e) => { document.querySelectorAll('#carta .kit-carta__panel').forEach((p) => { p.__per = 0; }); requestAnimationFrame(paginarVisible); });
  document.addEventListener('click', (e) => { if (e.target.closest?.('#carta .kit-tab')) setTimeout(paginarVisible, 0); });
  let rz, anchoAnt = innerWidth; addEventListener('resize', () => { if (innerWidth === anchoAnt) return; anchoAnt = innerWidth; clearTimeout(rz); rz = setTimeout(() => { document.querySelectorAll('#carta .kit-carta__panel').forEach((p) => { p.__per = 0; }); paginarVisible(); }, 200); });

  let visor;
  function cerrarVisor() { if (visor) { visor.remove(); visor = null; document.body.style.overflow = ''; } }
  document.addEventListener('click', (e) => {
    const b = e.target.closest?.('.kp-ver'); if (!b) return;
    visor = document.createElement('div'); visor.className = 'visor'; visor.setAttribute('role', 'dialog'); visor.setAttribute('aria-label', 'Foto del plato');
    visor.innerHTML = `<img src="${b.dataset.foto}" alt=""><button type="button" aria-label="Cerrar">×</button>`;
    visor.addEventListener('click', cerrarVisor); document.body.append(visor); document.body.style.overflow = 'hidden';
  });

  /* ---------- bakery: la fila se arrastra con el mouse desde cualquier lado ---------- */
  $$('[data-arrastre]').forEach((fila) => {
    let x0 = 0, s0 = 0, abajo = false, movio = false;
    fila.addEventListener('pointerdown', (e) => { if (e.pointerType !== 'mouse' || getComputedStyle(fila).display === 'grid' || e.target.closest('button')) return; abajo = true; movio = false; x0 = e.clientX; s0 = fila.scrollLeft; });
    addEventListener('pointermove', (e) => { if (!abajo) return; const dx = e.clientX - x0; if (Math.abs(dx) > 4) { movio = true; fila.classList.add('arrastrando'); } fila.scrollLeft = s0 - dx; });
    addEventListener('pointerup', () => { if (!abajo) return; abajo = false; fila.classList.remove('arrastrando'); });
    fila.addEventListener('click', (e) => { if (movio) { e.preventDefault(); e.stopPropagation(); movio = false; } }, true);
  });

  /* ---------- los 14 Kopis: lista + mapa con un grano por local ---------- */
  const lista = $('[data-locales]'), mapaEl = $('.loc-mapa');
  let SEDES = [], mapaApi = null;
  const COORD = { austria: [-34.5871639, -58.4025678], recoleta: [-34.5935451, -58.3942616], 'plaza-vicente-lopez': [-34.5940049, -58.388557], aguero: [-34.5926474, -58.4081849], botanico: [-34.583215, -58.4153862], parque: [-34.5808872, -58.4098535], oro: [-34.5803476, -58.4254032], 'villa-crespo': [-34.59332, -58.4358128], canitas: [-34.5711126, -58.4324793], nunez: [-34.5499785, -58.4552585], saavedra: [-34.5433142, -58.474113], 'la-plata': [-34.9277744, -57.9623037], paradiso: [-34.9159544, -57.9565039], santiago: [-27.7864246, -64.2548608] };
  const pintarLocales = (kit) => {
    SEDES = (kit.config?.sucursales || []).filter((s) => COORD[s.id]);
    lista.innerHTML = SEDES.map((s, k) => { const e = kit.abierto ? kit.abierto(s.horarios) : { abierto: true }; return `<button class="loc${k === 0 ? ' on' : ''}" type="button" role="listitem" data-id="${s.id}"><b>Kopi ${s.nombre}</b><span>${s.direccion} · ${s.barrio}</span><span class="est${e.abierto ? '' : ' cerrado'}"><i></i>${e.abierto ? `Abierto · cierra ${e.cierra} hs` : `Cerrado · abre ${e.abre ? e.abre + ' hs' : 'mañana'}`}</span></button>`; }).join('');
  };
  lista.addEventListener('click', (e) => {
    const b = e.target.closest('.loc'); if (!b) return;
    $$('.loc', lista).forEach((x) => x.classList.toggle('on', x === b));
    const s = SEDES.find((x) => x.id === b.dataset.id); const [lat, lng] = COORD[s.id];
    if (mapaApi) { mapaApi.irA({ lat, lng, zoom: 15, nombre: 'Kopi ' + s.nombre, direccion: s.direccion }); setTimeout(() => mapaApi.marcador.openPopup(), 650); }
    if (matchMedia('(max-width: 999px)').matches) mapaEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  mapaEl.addEventListener('kit:mapa', (e) => {
    mapaApi = e.detail; const L = window.L; if (!L) return;
    SEDES.forEach((s) => {
      const [lat, lng] = COORD[s.id];
      const m = L.marker([lat, lng], { icon: L.divIcon({ className: 'kit-mapa-marcador', html: '<span class="pin-chico" aria-hidden="true"></span>', iconSize: [0, 0] }), title: 'Kopi ' + s.nombre, zIndexOffset: -100 }).addTo(mapaApi.map);
      m.on('click', () => lista.querySelector(`[data-id="${s.id}"]`)?.click());
    });
  });
  const conKit = (kit) => { pintarLocales(kit); const c = $('[data-cuenta]'); const pintar = (ls) => { const n = (ls || []).reduce((a, l) => a + (l.cant || 0), 0); c.hidden = !n; c.textContent = n; }; document.addEventListener('kit:carrito', (e) => pintar(e.detail.lineas)); };
  if (window.kopiKit) conKit(window.kopiKit); else document.addEventListener('kopi:kit', (e) => conKit(e.detail), { once: true });
})();
