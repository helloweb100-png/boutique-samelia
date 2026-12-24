const WHATSAPP_NUMBER = "527223634079";

/* ==========================================================
   Boutique Samelia · «Salón de Luz»
   Cada módulo va en su propio try/catch: si uno falla, el resto sigue.
   El contenido es visible por defecto; todo lo que oculta/anima se
   activa con la clase `js` y siempre tiene un respaldo.
   ========================================================== */
(function () {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const safe = (nombre, fn) => { try { fn(); } catch (e) { if (window.console) console.warn('[samelia] módulo', nombre, e); } };
  const waLink = texto => (WHATSAPP_NUMBER ? 'https://wa.me/' + WHATSAPP_NUMBER + '?text=' + encodeURIComponent(texto) : '#contacto');
  const tienePin = !reduce;
  if (tienePin) html.classList.add('scrub-on');

  /* ---------- WhatsApp: enlaces y ocultamiento si no hay número ---------- */
  safe('whatsapp', () => {
    $$('[data-wa]').forEach(el => {
      if (!WHATSAPP_NUMBER) { el.hidden = true; return; }
      el.href = waLink(el.getAttribute('data-wa-texto') || 'Hola Samelia, quiero información.');
      el.target = '_blank';
      el.rel = 'noopener';
    });
    if (!WHATSAPP_NUMBER) {
      const wa = $('#wa'); if (wa) wa.hidden = true;
      const f = $('#form'); if (f) f.hidden = true;
      const alt = $('#conAlt'); if (alt) alt.hidden = false;
    }
  });

  /* ---------- Cargador ---------- */
  safe('cargador', () => {
    const c = $('#cargador'); const num = $('#cargaNum');
    const fin = () => { html.classList.add('cargado'); };
    if (!c) { fin(); return; }
    const dur = reduce ? 400 : 1600; const t0 = performance.now();
    (function paso(now) {
      const t = clamp((now - t0) / dur);
      if (num) num.textContent = String(Math.round(t * 100)).padStart(3, '0');
      if (t < 1) requestAnimationFrame(paso);
    })(t0);
    setTimeout(() => { c.classList.add('abre'); fin(); }, reduce ? 500 : 1700);
    setTimeout(() => { c.style.display = 'none'; }, reduce ? 800 : 2400);
  });

  /* ---------- Revelado + respaldo por geometría ---------- */
  let revelarGeo = () => {};
  safe('reveal', () => {
    const els = $$('[data-rev]');
    const mostrar = e => e.classList.add('rv');
    if (!('IntersectionObserver' in window)) { els.forEach(mostrar); return; }
    const io = new IntersectionObserver(es => {
      es.forEach(en => { if (en.isIntersecting) { mostrar(en.target); io.unobserve(en.target); } });
    }, { threshold: .12, rootMargin: '0px 0px -8% 0px' });
    els.forEach(e => io.observe(e));
    revelarGeo = () => {
      const h = window.innerHeight;
      els.forEach(e => {
        if (e.classList.contains('rv')) return;
        const r = e.getBoundingClientRect();
        if (r.top < h * .96) mostrar(e);
      });
    };
    setTimeout(revelarGeo, 2000);
    setTimeout(revelarGeo, 3500);
    window.addEventListener('load', () => setTimeout(revelarGeo, 2000));
    if (reduce) els.forEach(mostrar);
  });

  /* ---------- Partículas (polvo dorado y destellos) ---------- */
  function lienzo(canvas, modo, cantidad) {
    const ctx = canvas.getContext('2d'); if (!ctx) return null;
    let w = 0, h = 0, dpr = 1, visible = true, raf = 0, t = 0;
    const ps = [];
    const api = { boost: 0 };
    const medir = () => {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = Math.max(1, w * dpr); canvas.height = Math.max(1, h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    medir();
    for (let i = 0; i < cantidad; i++) {
      ps.push({
        x: Math.random(), y: Math.random(),
        r: modo === 'polvo' ? 1 + Math.random() * 2 : 3 + Math.random() * 6,
        v: .08 + Math.random() * .22, ph: Math.random() * 6.28, sp: .4 + Math.random() * .8, amp: 8 + Math.random() * 22,
        tw: .6 + Math.random() * 1.6
      });
    }
    const estrella = (x, y, r) => {
      ctx.beginPath();
      ctx.moveTo(x, y - r);
      ctx.quadraticCurveTo(x, y, x + r, y);
      ctx.quadraticCurveTo(x, y, x, y + r);
      ctx.quadraticCurveTo(x, y, x - r, y);
      ctx.quadraticCurveTo(x, y, x, y - r);
      ctx.fill();
    };
    const dibujar = () => {
      ctx.clearRect(0, 0, w, h);
      const activos = modo === 'polvo' ? ps.length : Math.round(lerp(ps.length * .5, ps.length, api.boost));
      for (let i = 0; i < activos; i++) {
        const p = ps[i];
        if (modo === 'polvo') {
          p.y -= p.v / h; if (p.y < -.02) { p.y = 1.02; p.x = Math.random(); }
          const x = p.x * w + Math.sin(t * p.sp + p.ph) * p.amp, y = p.y * h;
          const a = .35 + .55 * (.5 + .5 * Math.sin(t * p.tw * 2 + p.ph));
          ctx.shadowBlur = 8; ctx.shadowColor = 'rgba(232,199,122,.9)';
          ctx.fillStyle = 'rgba(201,151,63,' + a.toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(x, y, p.r, 0, 6.283); ctx.fill();
        } else {
          const a = Math.pow(.5 + .5 * Math.sin(t * p.tw + p.ph), 3);
          if (a < .02) continue;
          ctx.shadowBlur = 10; ctx.shadowColor = 'rgba(245,220,154,.9)';
          ctx.fillStyle = 'rgba(245,220,154,' + a.toFixed(2) + ')';
          estrella(p.x * w, p.y * h, p.r * (.6 + a * .6));
        }
      }
      ctx.shadowBlur = 0;
    };
    const bucle = () => { t += .016; dibujar(); raf = visible ? requestAnimationFrame(bucle) : 0; };
    if (reduce) { dibujar(); } else {
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(es => {
          visible = es[0].isIntersecting;
          if (visible && !raf) raf = requestAnimationFrame(bucle);
        }).observe(canvas);
      }
      raf = requestAnimationFrame(bucle);
    }
    window.addEventListener('resize', () => { medir(); if (reduce) dibujar(); });
    return api;
  }
  let destellosApi = null;
  safe('canvas', () => {
    const mob = window.innerWidth < 900;
    const a = $('#polvo'); if (a) lienzo(a, 'polvo', mob ? 36 : 90);
    const b = $('#polvo2'); if (b) lienzo(b, 'polvo', mob ? 30 : 70);
    const c = $('#destellos'); if (c) destellosApi = lienzo(c, 'estrella', 40);
  });

  /* ---------- Manifiesto: palabras que se encienden ---------- */
  let palabras = [];
  safe('manifiesto', () => {
    const p = $('#manP'); if (!p) return;
    const envolver = (nodo, enfasis) => {
      Array.from(nodo.childNodes).forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(parte => {
            if (!parte) return;
            if (/^\s+$/.test(parte)) { frag.appendChild(document.createTextNode(parte)); return; }
            const s = document.createElement('span');
            s.className = 'w' + (enfasis ? ' w--em' : '');
            s.textContent = parte; frag.appendChild(s); palabras.push(s);
          });
          nodo.replaceChild(frag, n);
        } else if (n.nodeType === 1 && n.tagName === 'EM') {
          envolver(n, true);
        }
      });
    };
    envolver(p, false);
  });

  /* ---------- Colección ---------- */
  const col = $('#coleccion'), track = $('#colTrack');
  const paneles = $$('.panel');
  let colDist = 0;
  const colDesk = () => tienePin && window.innerWidth >= 900;
  function medirCol() {
    if (!col || !track) return;
    if (colDesk()) {
      colDist = Math.max(0, track.scrollWidth - window.innerWidth);
      col.style.height = (colDist + window.innerHeight) + 'px';
    } else { col.style.height = ''; track.style.transform = ''; colDist = 0; }
  }

  /* ---------- Recorrido ---------- */
  const rec = $('#recorrido'), recFrame = $('#recFrame'), recMundo = $('#recMundo');
  const recTs = $$('.rec__t'), recHs = $$('.hs'), recCta = $('#recCta');
  safe('recorrido-init', () => { if (tienePin) recTs.forEach(t => t.classList.remove('on')); });

  /* ---------- Bucle único de scroll ---------- */
  const hdr = $('#hdr'), barra = $('#barra'), marq = $('#marqSk'), arribaAn = $('#arribaAn');
  const marqAnims = [];
  safe('marq-anim', () => { $$('.marq__run').forEach(r => { if (r.getAnimations) marqAnims.push(r.getAnimations()[0]); }); });
  const proc = $('#proceso'), procTl = $('#procTl'), pasos = $$('.paso');
  const man = $('#manifiesto');
  const pars = $$('[data-par]');
  const joy = $('#joyeria');
  let lastY = window.scrollY, vel = 0, skew = 0, running = false;
  const progPin = sec => { const r = sec.getBoundingClientRect(); const tot = r.height - window.innerHeight; return tot > 0 ? clamp(-r.top / tot) : 0; };

  function actualizar() {
    const vh = window.innerHeight, y = window.scrollY;
    const dy = y - lastY; lastY = y; vel = vel * .85 + dy * .15;
    const doc = document.documentElement.scrollHeight - vh;
    const pg = doc > 0 ? clamp(y / doc) : 0;

    safe('s-header', () => {
      if (hdr) {
        hdr.classList.toggle('peq', y > 40);
        if (!html.classList.contains('menu-open')) {
          if (y < 90 || dy < -6) hdr.classList.remove('oculto');
          else if (dy > 6) hdr.classList.add('oculto');
        }
      }
      if (barra) barra.style.transform = 'scaleX(' + pg.toFixed(4) + ')';
      if (arribaAn) arribaAn.style.strokeDashoffset = String(100 - pg * 100);
    });

    safe('s-marq', () => {
      if (!marq || reduce) return;
      skew = lerp(skew, clamp(vel * .35, -8, 8), .2);
      marq.style.setProperty('--sk', skew.toFixed(2) + 'deg');
      const rate = 1 + Math.min(Math.abs(vel) * .25, 4);
      marqAnims.forEach(a => { if (a) a.playbackRate = rate; });
    });

    safe('s-man', () => {
      if (!man || !tienePin || !palabras.length) return;
      const p = clamp((progPin(man) - .06) / .8);
      const n = palabras.length;
      palabras.forEach((w, i) => w.classList.toggle('on', p * n > i));
    });

    safe('s-col', () => {
      if (!col || !track || !paneles.length) return;
      let p = 0;
      if (colDesk()) {
        p = progPin(col);
        track.style.transform = 'translate3d(' + (-p * colDist).toFixed(1) + 'px,0,0)';
      } else {
        const max = track.scrollWidth - track.clientWidth;
        p = max > 0 ? clamp(track.scrollLeft / max) : 0;
      }
      let mejor = 0, mejorD = 9;
      paneles.forEach((pn, i) => {
        const r = pn.getBoundingClientRect();
        const c = (r.left + r.width / 2 - window.innerWidth / 2) / window.innerWidth;
        const cerca = clamp(1 - Math.abs(c) * 1.3);
        pn.style.setProperty('--s', lerp(1.18, 1, ease(cerca)).toFixed(3));
        pn.style.setProperty('--px', (clamp(c, -1, 1) * -40).toFixed(1) + 'px');
        pn.style.setProperty('--b', clamp(cerca * 1.25).toFixed(3));
        if (Math.abs(c) < mejorD) { mejorD = Math.abs(c); mejor = i; }
      });
      const cnt = $('#colCnt'); if (cnt) cnt.textContent = '0' + (mejor + 1) + ' / 0' + paneles.length;
      const bar = $('#colBar'); if (bar) bar.style.setProperty('--cp', (.25 + .75 * p).toFixed(3));
    });

    safe('s-rec', () => {
      if (!rec || !tienePin || !recFrame) return;
      const p = progPin(rec);
      const t = ease(clamp(p / .34));
      const top = 16 * (1 - t), side = 22 * (1 - t);
      const rad = (window.innerWidth * (1 - 2 * .22) / 2) * (1 - t);
      const rb = 28 * (1 - t);
      recFrame.style.clipPath = 'inset(' + top.toFixed(2) + '% ' + side.toFixed(2) + '% ' + top.toFixed(2) + '% ' + side.toFixed(2) + '% round ' + rad.toFixed(1) + 'px ' + rad.toFixed(1) + 'px ' + rb.toFixed(1) + 'px ' + rb.toFixed(1) + 'px)';
      const z = p <= .34 ? lerp(1, 1.12, p / .34) : lerp(1.12, 1.9, ease(clamp((p - .34) / .66)));
      if (recMundo) recMundo.style.setProperty('--z', z.toFixed(4));
      const idx = p < .3 ? 0 : p < .6 ? 1 : p < .85 ? 2 : 3;
      recTs.forEach((el, i) => el.classList.toggle('on', i === idx));
      recHs.forEach(h => h.classList.toggle('on', p > parseFloat(h.getAttribute('data-th') || '1')));
      if (recCta) recCta.classList.toggle('on', p > .88);
      const bar = $('#recBar'); if (bar) bar.style.setProperty('--rp', p.toFixed(3));
    });

    safe('s-proc', () => {
      if (!procTl || !proc) return;
      const r = procTl.getBoundingClientRect();
      const p = clamp((vh * .62 - r.top) / r.height);
      procTl.style.setProperty('--p', p.toFixed(4));
      if (tienePin) {
        const act = Math.min(pasos.length - 1, Math.floor(p * pasos.length * .999));
        pasos.forEach((el, i) => { el.classList.toggle('on', i === act && p > 0.02); el.classList.toggle('pas', i < act); });
      }
    });

    safe('s-par', () => {
      if (reduce) return;
      pars.forEach(el => {
        const pr = el.parentElement.getBoundingClientRect();
        if (pr.bottom < -200 || pr.top > vh + 200) return;
        const off = pr.top + pr.height / 2 - vh / 2;
        el.style.setProperty('--py', (off * parseFloat(el.getAttribute('data-par'))).toFixed(1) + 'px');
      });
    });

    safe('s-joy', () => {
      if (!joy || !destellosApi) return;
      const r = joy.getBoundingClientRect();
      destellosApi.boost = clamp((vh - r.top) / (r.height + vh) * 1.6);
    });

    revelarGeo();
    if (Math.abs(vel) > .05 || Math.abs(skew) > .05) req();
  }
  function req() { if (!running) { running = true; requestAnimationFrame(() => { running = false; actualizar(); }); } }
  window.addEventListener('scroll', req, { passive: true });
  window.addEventListener('resize', () => { safe('resize', medirCol); req(); });
  window.addEventListener('load', () => { safe('load', medirCol); req(); setTimeout(() => { medirCol(); req(); }, 600); });
  if (track) track.addEventListener('scroll', req, { passive: true });
  safe('init-medidas', () => { medirCol(); req(); });

  /* ---------- Hero: tilt, parallax con puntero y orientación ---------- */
  safe('hero', () => {
    const hero = $('#inicio'), arco = $('#arco'); if (!hero || !arco || reduce) return;
    const fijar = (x, y) => {
      arco.style.setProperty('--ry', (x * 6).toFixed(2) + 'deg');
      arco.style.setProperty('--rx', (-y * 6).toFixed(2) + 'deg');
      arco.style.setProperty('--px', (x * 14).toFixed(1) + 'px');
      arco.style.setProperty('--py', (y * 14).toFixed(1) + 'px');
    };
    if (fine) {
      hero.addEventListener('pointermove', e => fijar(e.clientX / window.innerWidth - .5, e.clientY / window.innerHeight - .5) );
      hero.addEventListener('pointerleave', () => fijar(0, 0));
    } else if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission !== 'function') {
      window.addEventListener('deviceorientation', e => {
        if (e.gamma == null) return;
        fijar(clamp(e.gamma / 40, -.5, .5), clamp((e.beta - 45) / 60, -.5, .5));
      }, { passive: true });
    }
  });

  /* ---------- Cursor, botones magnéticos, tilt de tarjetas ---------- */
  safe('cursor', () => {
    if (!fine || reduce) return;
    const cur = $('#cursor'); if (!cur) return;
    cur.hidden = false;
    let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
    window.addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; }, { passive: true });
    (function loop() { cx = lerp(cx, x, .18); cy = lerp(cy, y, .18); cur.style.transform = 'translate3d(' + cx.toFixed(1) + 'px,' + cy.toFixed(1) + 'px,0)'; requestAnimationFrame(loop); })();
    document.addEventListener('pointerover', e => {
      const t = e.target.closest ? e.target : null; if (!t) return;
      const ver = t.closest('[data-cursor="ver"]');
      cur.classList.toggle('is-ver', !!ver);
      cur.classList.toggle('is-link', !ver && !!t.closest('a,button,select,input,textarea'));
    });
  });
  safe('magnetico', () => {
    if (!fine || reduce) return;
    $$('.btn').forEach(b => {
      b.addEventListener('pointermove', e => {
        const r = b.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2), dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
        b.style.transform = 'translate(' + (dx * 8).toFixed(1) + 'px,' + (dy * 8).toFixed(1) + 'px)';
      });
      b.addEventListener('pointerleave', () => { b.style.transform = ''; });
    });
  });
  safe('tilt', () => {
    if (!fine || reduce) return;
    $$('.tilt').forEach(c => {
      c.addEventListener('pointermove', e => {
        const r = c.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
        c.style.setProperty('--ry', ((x - .5) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--rx', ((.5 - y) * 12).toFixed(2) + 'deg');
        c.style.setProperty('--mx', (x * 100).toFixed(1) + '%');
        c.style.setProperty('--my', (y * 100).toFixed(1) + '%');
      });
      c.addEventListener('pointerleave', () => { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    });
  });

  /* ---------- Joyería: linterna ---------- */
  safe('linterna', () => {
    if (!joy) return;
    const luz = $('#joyLuz'); if (!luz) return;
    const mover = (cx, cy) => {
      const r = joy.getBoundingClientRect();
      luz.style.setProperty('--lx', (cx - r.left) + 'px');
      luz.style.setProperty('--ly', (cy - r.top) + 'px');
    };
    joy.addEventListener('pointermove', e => mover(e.clientX, e.clientY));
    joy.addEventListener('touchmove', e => { if (e.touches[0]) mover(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
  });

  /* ---------- Encuentra tu look ---------- */
  safe('look', () => {
    const tabs = $$('#lookTabs [role="tab"]'); if (!tabs.length) return;
    const wrap = $('#lookTabs'), ind = $('#lookInd'), panel = $('#lookPanel');
    const tit = $('#lookTit'), fra = $('#lookFra'), pzs = $('#lookPzs'), cta = $('#lookCta');
    const ICON = ['i-vestido', 'i-bolsa', 'i-zapato', 'i-joya'];
    const DATA = [
      { t: 'Cena elegante', f: 'Una noche especial pide una entrada con presencia.', p: ['Vestido de noche', 'Bolsa de mano', 'Tacones dorados', 'Collar con brillo'] },
      { t: 'Fiesta o evento', f: 'Brilla desde que llegas hasta la última canción.', p: ['Vestido largo', 'Clutch', 'Tacones de gala', 'Aretes statement'] },
      { t: 'Día a día con estilo', f: 'Comodidad con detalle, para lucir bien sin pensarlo.', p: ['Prenda de tono neutro', 'Bolsa estructurada', 'Calzado cómodo', 'Accesorios discretos'] },
      { t: 'Un regalo especial', f: 'Sorprende con algo que se estrena con ilusión.', p: ['Bolsa', 'Joyería', 'Accesorio', 'Te ayudamos a acertar'] }
    ];
    const colocar = (animar) => {
      const sel = tabs.find(t => t.getAttribute('aria-selected') === 'true') || tabs[0];
      if (ind && wrap) {
        ind.style.left = sel.offsetLeft + 'px'; ind.style.top = sel.offsetTop + 'px';
        ind.style.width = sel.offsetWidth + 'px'; ind.style.height = sel.offsetHeight + 'px';
        wrap.classList.add('ok');
        if (!animar) { ind.style.transition = 'none'; requestAnimationFrame(() => { ind.style.transition = ''; }); }
      }
    };
    const elegir = (i, foco) => {
      tabs.forEach((t, k) => { const on = k === i; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      if (foco) tabs[i].focus();
      const d = DATA[i];
      panel.setAttribute('aria-labelledby', 'tab-' + i);
      tit.textContent = d.t; fra.textContent = d.f;
      pzs.innerHTML = '';
      d.p.forEach((txt, k) => {
        const li = document.createElement('li'); li.style.setProperty('--n', k);
        li.innerHTML = '<svg aria-hidden="true"><use href="#' + ICON[k] + '"/></svg><span></span>';
        li.querySelector('span').textContent = txt; pzs.appendChild(li);
      });
      if (window.anime && !reduce) {
        $$('#lookPzs li').forEach(li => { li.style.animation = 'none'; li.style.opacity = 0; });
        window.anime({ targets: '#lookPzs li', opacity: [0, 1], translateY: [18, 0], scale: [.94, 1], delay: window.anime.stagger(90), duration: 700, easing: 'easeOutExpo' });
      }
      if (cta) { cta.setAttribute('data-wa-texto', 'Hola Samelia, busco un look para: ' + d.t + '. ¿Qué me recomiendan?'); if (WHATSAPP_NUMBER) cta.href = waLink('Hola Samelia, busco un look para: ' + d.t + '. ¿Qué me recomiendan?'); }
      colocar(true);
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => elegir(i, false));
      t.addEventListener('keydown', e => {
        let n = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') n = (i + 1) % tabs.length;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') n = (i - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0; if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); elegir(n, true); }
      });
    });
    colocar(false);
    window.addEventListener('resize', () => colocar(false));
    window.addEventListener('load', () => colocar(false));
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => colocar(false));
  });

  /* ---------- FAQ ---------- */
  safe('faq', () => {
    const bs = $$('.faq__b');
    bs.forEach(b => b.addEventListener('click', () => {
      const abrir = b.getAttribute('aria-expanded') !== 'true';
      bs.forEach(o => o.setAttribute('aria-expanded', 'false'));
      b.setAttribute('aria-expanded', String(abrir));
    }));
  });

  /* ---------- Menú móvil ---------- */
  safe('menu', () => {
    const btn = $('#burger'), menu = $('#menu'); if (!btn || !menu) return;
    const set = abierto => {
      btn.setAttribute('aria-expanded', String(abierto));
      btn.setAttribute('aria-label', abierto ? 'Cerrar menú' : 'Abrir menú');
      menu.classList.toggle('abierto', abierto);
      menu.setAttribute('aria-hidden', String(!abierto));
      html.classList.toggle('menu-open', abierto);
      if (abierto && hdr) hdr.classList.remove('oculto');
    };
    btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
    $$('a', menu).forEach(a => a.addEventListener('click', () => set(false)));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') set(false); });
    window.addEventListener('resize', () => { if (window.innerWidth >= 900) set(false); });
  });

  /* ---------- Enlace activo del menú ---------- */
  safe('nav-activo', () => {
    if (!('IntersectionObserver' in window)) return;
    const links = $$('.nav a');
    const mapa = {}; links.forEach(a => { mapa[a.getAttribute('href').slice(1)] = a; });
    const io = new IntersectionObserver(es => {
      es.forEach(en => {
        if (en.isIntersecting && mapa[en.target.id]) { links.forEach(l => l.classList.remove('act')); mapa[en.target.id].classList.add('act'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    Object.keys(mapa).forEach(id => { const s = document.getElementById(id); if (s) io.observe(s); });
  });

  /* ---------- Formulario → WhatsApp ---------- */
  safe('formulario', () => {
    const f = $('#form'); if (!f) return;
    const err = $('#formErr');
    f.addEventListener('submit', e => {
      e.preventDefault();
      const nombre = f.nombre.value.trim();
      if (!nombre) { if (err) err.hidden = false; f.nombre.focus(); return; }
      if (err) err.hidden = true;
      if (!WHATSAPP_NUMBER) return;
      const msg = f.mensaje.value.trim();
      const texto = 'Hola Samelia, soy ' + nombre + '. Me interesa: ' + f.interes.value + '.' + (msg ? ' ' + msg.replace(/[.\s]+$/, '') + '.' : '') + ' Los vi en su página web.';
      window.open(waLink(texto), '_blank', 'noopener');
    });
    f.nombre.addEventListener('input', () => { if (err) err.hidden = true; });
  });

  /* ---------- Botón flotante: burbuja ---------- */
  safe('wa-burbuja', () => {
    if (!WHATSAPP_NUMBER) return;
    const bur = $('#waBur'), cierra = $('#waCierra'); if (!bur) return;
    let cerrada = false;
    try { cerrada = sessionStorage.getItem('samelia-burbuja') === '1'; } catch (e) { /* sin almacenamiento */ }
    if (!cerrada) setTimeout(() => { bur.hidden = false; }, 6000 + 2400);
    if (cierra) cierra.addEventListener('click', () => { bur.hidden = true; try { sessionStorage.setItem('samelia-burbuja', '1'); } catch (e) { /* nada */ } });
  });

  /* ---------- Anime.js: dibujo extra de vetas (opcional) ---------- */
  safe('anime-vetas', () => {
    if (!window.anime || reduce) return;
    window.anime({ targets: '.hero__chip, .chip__in', scale: [.9, 1], duration: 900, delay: window.anime.stagger(120, { start: 1500 }), easing: 'easeOutBack' });
  });
})();
