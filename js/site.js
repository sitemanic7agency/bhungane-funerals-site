(() => {
  'use strict';
  const NUMBER = '27737119561';
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const wa = (msg) => `https://wa.me/${NUMBER}?text=${encodeURIComponent(msg)}`;
  const still = matchMedia('(prefers-reduced-motion: reduce)');

  /* Every word this script writes, in both languages */
  const zu = root.lang === 'zu';
  const L = zu ? {
    ask: 'Sibuze', month: '/ ngenyanga',
    one: 'Ilungu elilodwa 18–64', oneOld: 'Ilungu elilodwa 65–94', fam: 'Umndeni', famOld: ', ilungu 65–94',
    mOne: (d) => `Sawubona, ngicela ukubuza ngohlelo lwe-${d.plan} luka-${d.single} ngenyanga.`,
    mOld: (d) => `Sawubona, ngicela ukubuza ngohlelo lwe-${d.plan} lwelungu elineminyaka engu-65 kuya ku-94 luka-${d.senior} ngenyanga.`,
    mFam: (d, m, a) => `Sawubona, ngicela ukubuza ngohlelo lwe-${d.plan} lomndeni wami (${m}) luka-${a} ngenyanga.`,
    mFamOld: (d, m) => `Sawubona, ngicela ukubuza ngohlelo lwe-${d.plan} lomndeni wami (${m}). Ilungu eliyinhloko lineminyaka ephakathi kuka-65 no-94.`,
    quote: 'Sawubona Bhunganeh Funerals — ngicela intengo.',
    urgent: 'Sawubona Bhunganeh Funerals — kukhona oshonile futhi umndeni wami udinga usizo manje.',
    about: (n) => `Sawubona Bhunganeh Funerals — ngicela ukubuza ngalokhu: ${n}.`, name: 'Igama: ', phone: 'Ucingo: '
  } : {
    ask: 'Ask us', month: '/ month',
    one: 'Single member 18–64', oneOld: 'Single member 65–94', fam: 'Family', famOld: ', member 65–94',
    mOne: (d) => `Hi, I would like to ask about the ${d.plan} plan at ${d.single} a month.`,
    mOld: (d) => `Hi, I would like to ask about the ${d.plan} plan for a member aged 65 to 94 at ${d.senior} a month.`,
    mFam: (d, m, a) => `Hi, I would like to ask about the ${d.plan} plan for my family (${m}) at ${a} a month.`,
    mFamOld: (d, m) => `Hi, I would like to ask about the ${d.plan} plan for my family (${m}). The main member is between 65 and 94.`,
    quote: 'Hi Bhunganeh Funerals — I would like to request a quote.',
    urgent: 'Hi Bhunganeh Funerals — a death has occurred and my family needs help now.',
    about: (n) => `Hi Bhunganeh Funerals — I would like to ask about ${n.toLowerCase()}.`, name: 'Name: ', phone: 'Phone: '
  };

  /* Changing language keeps you at the same spot, so only the words change */
  const spots = () => $$('main section, main .phead, footer');
  $$('[data-lang]').forEach((a) => a.addEventListener('click', () => {
    const all = spots(), i = all.findLastIndex((x) => x.getBoundingClientRect().top <= 120);
    const box = i < 0 ? null : all[i].getBoundingClientRect();
    try { sessionStorage.setItem('bf-spot', JSON.stringify({ i, k: box ? (120 - box.top) / box.height : 0, t: Date.now() })); } catch (_) { /* private mode */ }
  }));
  try {
    const at = JSON.parse(sessionStorage.getItem('bf-spot') || 'null');
    sessionStorage.removeItem('bf-spot');
    if (at && at.i >= 0 && Date.now() - at.t < 15000) {
      root.classList.add('lit');
      const box = spots()[at.i].getBoundingClientRect();
      scrollTo(0, box.top + scrollY + box.height * at.k - 120);
    } else if (at) root.classList.add('lit');
  } catch (_) { /* private mode */ }

  /* Things that open and close */
  const toggle = (box, btn, open) => {
    box.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  $$('.qa').forEach((qa) => {
    const b = $('button', qa);
    b.addEventListener('click', () => toggle(qa, b, !qa.classList.contains('open')));
  });
  /* Immediate need: the number opens a choice of phone call or WhatsApp */
  const num = $('.num');
  if (num) {
    const now = num.closest('.now');
    num.addEventListener('click', () => toggle(now, num, !now.classList.contains('open')));
  }

  /* Plans: one open at a time. The plan you tapped stays under your finger
     while the one above it closes. */
  const wide = matchMedia('(min-width:1000px)');
  const plans = $$('.plan');
  const hold = (el) => {
    const y = el.getBoundingClientRect().top, t0 = performance.now();
    const step = (t) => {
      scrollBy(0, el.getBoundingClientRect().top - y);
      if (t - t0 < 520) held = requestAnimationFrame(step);
    };
    cancelAnimationFrame(held); held = requestAnimationFrame(step);
  };
  let held = 0;
  addEventListener('touchmove', () => cancelAnimationFrame(held), { passive: true });
  addEventListener('wheel', () => cancelAnimationFrame(held), { passive: true });
  plans.forEach((card) => {
    const b = $('.opt', card);
    b.addEventListener('click', () => {
      const open = wide.matches || !card.classList.contains('open');
      if (!wide.matches) hold(b);
      plans.forEach((c) => toggle(c, $('.opt', c), c === card && open));
    });
  });
  /* Wide screens always show one plan */
  wide.addEventListener('change', () => {
    if (wide.matches && plans.length && !$('.plan.open')) toggle(plans[0], $('.opt', plans[0]), true);
  });

  /* Menu on phones and tablets */
  const menu = $('.menu');
  const shut = () => toggle(menu.parentElement, menu, false);
  menu.addEventListener('click', () => toggle(menu.parentElement, menu, menu.getAttribute('aria-expanded') !== 'true'));
  $$('.nav a').forEach((a) => a.addEventListener('click', shut));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { shut(); menu.focus(); }
  });

  /* Cover finder: two questions re-price all four plans */
  const pick = $('.pick');
  if (pick) {
    const read = () => ({ who: $('[name=who]:checked').value, age: $('[name=age]:checked').value });
    const draw = (now) => {
      const { who, age } = read();
      $$('.plan').forEach((card) => {
        const d = card.dataset, fam = who !== 'single', m = who === 'big' ? 'M+13' : 'M+9', sum = who === 'big' ? d.big : d.family, old = age === 'senior';
        const fill = () => {
          $('.who', card).textContent = fam ? `${L.fam} ${m}${old ? L.famOld : ''}` : (old ? L.oneOld : L.one);
          $$('.amt', card).forEach((x) => { x.textContent = fam ? (old ? L.ask : sum) : (old ? d.senior : d.single); });
          $('.unit', card).textContent = fam && old ? '' : L.month;
          $('.ask', card).href = wa((fam ? (old ? L.mFamOld : L.mFam) : (old ? L.mOld : L.mOne))(d, m, sum));
          card.classList.remove('swap');
        };
        if (now) return fill();
        card.classList.add('swap');
        clearTimeout(card.t); card.t = setTimeout(fill, 300);
      });
    };
    pick.addEventListener('change', () => draw(false));
    draw(true);
  }

  /* Quote form: writes a WhatsApp message, never blocks anyone */
  const form = $('.form');
  if (form) {
    const send = $('.send', form);
    let need = null;
    const compose = () => {
      const v = (n) => form.elements[n].value.trim();
      const lines = [!need ? L.quote : need.dataset.now ? L.urgent : L.about(need.textContent)];
      if (v('name')) lines.push(L.name + v('name'));
      if (v('phone')) lines.push(L.phone + v('phone'));
      if (v('message')) lines.push(v('message'));
      send.href = wa(lines.join('\n'));
    };
    $$('.chips button', form).forEach((c) => c.addEventListener('click', () => {
      need = need === c ? null : c;
      $$('.chips button', form).forEach((o) => o.setAttribute('aria-pressed', String(o === need)));
      compose();
    }));
    form.addEventListener('input', compose);
    form.addEventListener('submit', (e) => { e.preventDefault(); send.click(); });
    compose();
  }

  /* Calm scrolling to a section. Any touch or wheel hands control back. */
  let raf = 0;
  const stop = () => cancelAnimationFrame(raf);
  ['wheel', 'touchstart', 'keydown'].forEach((t) => addEventListener(t, stop, { passive: true }));
  const glide = (el) => {
    const pad = parseFloat(getComputedStyle(root).scrollPaddingTop) || 0;
    const end = Math.max(0, Math.min(el.getBoundingClientRect().top + scrollY - pad, root.scrollHeight - innerHeight));
    const start = scrollY, dist = end - start;
    if (still.matches || Math.abs(dist) < 4) return scrollTo(0, end);
    const ms = Math.min(1400, 750 + Math.abs(dist) * .14), t0 = performance.now();
    stop();
    const step = (t) => {
      const k = Math.min((t - t0) / ms, 1);
      const e = k < .5 ? 4 * k ** 3 : 1 - ((-2 * k + 2) ** 3) / 2;
      scrollTo(0, start + dist * e);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || a.target) return;
    const url = new URL(a.href, location.href);
    if (!/^(https?|file):/.test(url.protocol) || url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.hash) {
      const el = document.getElementById(url.hash.slice(1));
      if (!el) return;
      e.preventDefault();
      glide(el);
      el.setAttribute('tabindex', '-1'); el.focus({ preventScroll: true });
      try { history.pushState(null, '', url.hash); } catch (_) { /* framed preview */ }
    } else if (root.classList.contains('soft') && !still.matches) {
      e.preventDefault();
      root.classList.add('leaving');
      setTimeout(() => { location.href = a.href; }, 420);
    }
  });
  addEventListener('pageshow', () => root.classList.remove('leaving'));

  /* Sections arrive once, quietly */
  const rv = $$('.rv');
  if ('IntersectionObserver' in window && !still.matches) {
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); }
    }), { rootMargin: '0px 0px -8% 0px' });
    rv.forEach((x) => io.observe(x));
  } else rv.forEach((x) => x.classList.add('in'));

  /* Floating Call and WhatsApp icons: hidden while the same buttons are on
     screen, and while they would sit on top of the plan buttons. */
  const dock = $('.dock');
  if (dock && 'IntersectionObserver' in window) {
    const seen = new Set();
    const watch = (rootMargin) => new IntersectionObserver((es) => {
      es.forEach((x) => (x.isIntersecting ? seen.add(x.target) : seen.delete(x.target)));
      const near = [...seen].some((x) => x.dataset.nopill !== 'near' || innerWidth < 1360);
      dock.classList.toggle('show', !near);
    }, { rootMargin });
    const any = watch('0px 0px -40px 0px'), low = watch('-76% 0px 0px 0px');
    $$('[data-nopill]').forEach((z) => (z.dataset.nopill === 'near' ? low : any).observe(z));
    if (!$('[data-nopill]')) dock.classList.add('show');
  } else if (dock) dock.classList.add('show');

  /* Mark the section being read in the menu */
  const links = $$('.nav a[href^="#"]');
  if (links.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((es) => es.forEach((x) => {
      if (!x.isIntersecting) return;
      links.forEach((l) => l.removeAttribute('aria-current'));
      const on = links.find((l) => l.hash === '#' + x.target.id);
      if (on) on.setAttribute('aria-current', 'true');
    }), { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id], .hero[id]').forEach((s) => io.observe(s));
  }
})();
