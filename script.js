const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/PYB3HUD7NZ';

(() => {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(pointer: fine)').matches;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* header */
  const header = $('#header');
  const onScroll = () => header && header.classList.toggle('scrolled', window.scrollY > 8);
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* burger */
  const burger = $('#burger'), nav = $('#nav');
  const closeNav = () => { burger.classList.remove('is-open'); nav.classList.remove('is-open'); burger.setAttribute('aria-expanded', 'false'); };
  burger && burger.addEventListener('click', () => {
    const open = !nav.classList.contains('is-open');
    burger.classList.toggle('is-open', open); nav.classList.toggle('is-open', open);
    burger.setAttribute('aria-expanded', String(open));
  });
  $$('#nav a').forEach(a => a.addEventListener('click', closeNav));

  /* smooth scroll (Lenis if loaded) */
  let lenis = null;
  if (!reduce && window.Lenis) {
    lenis = new window.Lenis({ duration: 1.1, easing: t => 1 - Math.pow(1 - t, 4) });
    if (window.gsap && window.ScrollTrigger) {
      lenis.on('scroll', window.ScrollTrigger.update);
      window.gsap.ticker.add(t => lenis.raf(t * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
      requestAnimationFrame(raf);
    }
  }
  const scrollToEl = el => {
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: -72 });
    else window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - 72, behavior: reduce ? 'auto' : 'smooth' });
  };
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const href = a.getAttribute('href');
    if (href.length <= 1) return;
    const t = document.querySelector(href);
    if (!t) return;
    e.preventDefault();
    scrollToEl(t);
  }));

  /* hero rack tilt */
  const rack = $('.rack3d');
  if (rack && fine && !reduce) {
    let tx = 0, ty = 0, cx = 0, cy = 0;
    window.addEventListener('pointermove', e => {
      tx = (e.clientX / window.innerWidth - .5) * 2;
      ty = (e.clientY / window.innerHeight - .5) * 2;
    }, { passive: true });
    const loop = () => {
      cx += (tx - cx) * 0.06; cy += (ty - cy) * 0.06;
      rack.style.transform = `rotateY(${-16 + cx * 12}deg) rotateX(${6 - cy * 8}deg)`;
      requestAnimationFrame(loop);
    };
    loop();
  }

  /* ticker: loop, speed follows scroll velocity */
  const tick = $('#ticker');
  if (tick) {
    tick.innerHTML += tick.innerHTML;
    $$('span', tick).slice(tick.children.length / 2).forEach(s => s.setAttribute('aria-hidden', 'true'));
    if (!reduce) {
      let x = 0;
      const step = () => {
        const v = lenis ? Math.abs(lenis.velocity || 0) : 0;
        x -= 0.5 + Math.min(v, 40) * 0.12;
        const half = tick.scrollWidth / 2;
        if (-x >= half) x += half;
        tick.style.transform = `translate3d(${x}px,0,0)`;
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  /* map scene */
  const map = $('#map');
  if (map) {
    const NS = 'http://www.w3.org/2000/svg';
    const dcs = [
      { x: 92, y: 150, l: '' }, { x: 176, y: 122, l: '', win: 3 }, { x: 128, y: 262, l: '' },
      { x: 340, y: 116, l: 'Санкт-Петербург', win: 2 }, { x: 440, y: 186, l: 'Москва', win: 1 },
      { x: 412, y: 236, l: '' }, { x: 478, y: 222, l: '' }, { x: 500, y: 146, l: 'МО' },
      { x: 560, y: 270, l: 'Города России' }, { x: 320, y: 268, l: '' }
    ];
    const gL = $('#links'), gD = $('#dcs');
    dcs.forEach((d, i) => {
      const p = document.createElementNS(NS, 'path');
      p.setAttribute('d', `M320 388 Q ${(320 + d.x) / 2} ${(388 + d.y) / 2 + 40} ${d.x} ${d.y}`);
      if (!d.win) p.classList.add('lose');
      gL.appendChild(p);
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('class', 'dc' + (d.win ? ' win' : ' lose'));
      g.innerHTML = `<circle class="halo" cx="${d.x}" cy="${d.y}" r="16"/><circle class="core" cx="${d.x}" cy="${d.y}" r="8"/>` +
        (d.l ? `<text x="${d.x}" y="${d.y + 26}" text-anchor="middle">${d.l}</text>` : '') +
        (d.win ? `<g class="badge"><rect x="${d.x - 46}" y="${d.y - 42}" width="92" height="26" rx="13"/><text x="${d.x}" y="${d.y - 24}" text-anchor="middle">Вариант ${d.win}</text></g>` : '');
      gD.appendChild(g);
    });

    const steps = $$('#steps li'), filter = $('#filter');
    let cur = -1;
    const setStep = n => {
      if (n === cur) return; cur = n;
      steps.forEach((li, i) => li.classList.toggle('is-on', i <= n));
      ['s1', 's2', 's3'].forEach((c, i) => map.classList.toggle(c, n >= i + 1));
      filter.classList.toggle('is-on', n >= 2);
    };
    steps.forEach((li, i) => li.addEventListener('click', () => setStep(i)));

    if (reduce || !window.gsap || !window.ScrollTrigger) {
      setStep(3);
    } else {
      setStep(0);
      gsap.registerPlugin(ScrollTrigger);
      const mm = gsap.matchMedia();
      mm.add('(min-width: 901px)', () => {
        ScrollTrigger.create({
          trigger: '#how', start: 'top top', end: '+=1600', pin: '.scene__pin', scrub: true,
          onUpdate: s => setStep(Math.min(3, Math.floor(s.progress * 4.2)))
        });
      });
      mm.add('(max-width: 900px)', () => {
        ScrollTrigger.create({
          trigger: '#how', start: 'top 60%', end: 'bottom 70%',
          onUpdate: s => setStep(Math.min(3, Math.floor(s.progress * 4.2)))
        });
      });
    }
  }

  /* picker → rack → form */
  const picker = $('#picker'), list = $('#rackList'), hint = $('#pickHint');
  const groups = { what: 'Что', where: 'Где', req: 'Требования', load: 'Нагрузка' };
  const collect = () => {
    const out = {};
    Object.keys(groups).forEach(k => {
      const v = $$(`input[name="${k}"]:checked`, picker).map(i => i.value);
      if (v.length) out[k] = v;
    });
    return out;
  };
  const render = () => {
    const data = collect();
    const items = [];
    Object.keys(data).forEach(k => data[k].forEach(v => items.push(v)));
    const prev = new Set($$('li', list).map(li => li.textContent));
    list.innerHTML = '';
    if (!items.length) { list.innerHTML = '<li class="empty">Отметьте параметры слева</li>'; }
    items.forEach(v => {
      const li = document.createElement('li');
      li.textContent = v;
      if (prev.has(v)) li.style.animation = 'none';
      list.appendChild(li);
    });
    hint.textContent = `Заполнено ${Object.keys(data).length} из 4`;
  };
  picker && picker.addEventListener('change', render);

  const params = $('#params'), paramsBox = $('#paramsBox'), paramsText = $('#paramsText');
  $('#pickSend') && $('#pickSend').addEventListener('click', () => {
    const data = collect();
    if (!Object.keys(data).length) { hint.textContent = 'Отметьте хотя бы один параметр'; return; }
    const str = Object.keys(data).map(k => `${groups[k]}: ${data[k].join(', ')}`).join('; ');
    params.value = str;
    params.dispatchEvent(new Event('input', { bubbles: true }));
    paramsText.textContent = str;
    paramsBox.hidden = false;
    scrollToEl($('#contact'));
    setTimeout(() => { const n = $('#leadForm input[name="name"]'); n && n.focus({ preventScroll: true }); }, 900);
  });

  /* hide floating button over the form */
  const fab = $('.fab'), contactSec = $('#contact');
  if (fab && contactSec && 'IntersectionObserver' in window) {
    new IntersectionObserver(es => es.forEach(en => fab.classList.toggle('is-hidden', en.isIntersecting)), { threshold: 0.05 }).observe(contactSec);
  }

  /* form → Worker → Telegram */
  const form = $('#leadForm'), msg = $('#msg');
  const prepareMail = document.getElementById('prepareMail');
  const clearMessage = () => {
    msg.textContent = '';
    msg.className = 'fm__msg';
  };
  const readLead = () => {
    clearMessage();
    const fd = new FormData(form);
    const payload = {};
    fd.forEach((v, k) => { payload[k] = String(v).trim(); });
    if (payload._gotcha) return;
    if (!payload.name || !payload.contact) { msg.classList.add('err'); msg.textContent = 'Укажите имя и телефон, e-mail или Telegram.'; return; }
    if (!form.consent.checked) { msg.classList.add('err'); msg.textContent = 'Отметьте согласие на обработку персональных данных.'; return; }
    delete payload.consent; delete payload._gotcha;
    if (!payload.params) delete payload.params;
    payload.source = 'Сайт Magrit: заявка на подбор';
    return payload;
  };
  const offerEmail = (payload, uncertain) => {
    const text = ['Имя: ' + payload.name, 'Контакт: ' + payload.contact, 'Компания: ' + (payload.company || ''), 'Задача: ' + (payload.task || ''), payload.params ? 'Параметры: ' + payload.params : ''].join('\r\n').trim();
    const link = (href, label) => { const a = document.createElement('a'); a.href = href; a.textContent = label; return a; };
    let href = 'mailto:info@magritt.ru?subject=' + encodeURIComponent('Заявка с сайта');
    const full = href + '&body=' + encodeURIComponent(text);
    const fits = full.length < 1900;
    if (fits) href = full;
    const copy = document.createElement('button');
    copy.type = 'button'; copy.className = 'fm__copy'; copy.textContent = 'Скопировать текст заявки';
    const area = document.createElement('textarea');
    area.readOnly = true; area.rows = 6; area.value = text; area.hidden = true; area.setAttribute('aria-label', 'Текст заявки');
    copy.addEventListener('click', () => {
      const manual = () => { area.hidden = false; area.select(); copy.textContent = 'Выделили текст ниже, скопируйте его'; };
      if (!navigator.clipboard) return manual();
      navigator.clipboard.writeText(text).then(() => { copy.textContent = 'Скопировано'; }, manual);
    });
    if (uncertain) msg.append('Браузер не получил подтверждение. Заявка могла дойти. Если мы не ответим, воспользуйтесь почтой. ');
    else msg.append('Заявка подготовлена. Сайт её не отправлял. ');
    if (fits) {
      msg.append(link(href, 'Открыть письмо'), ' на info@magritt.ru. Проверьте текст и нажмите «Отправить» в почтовом приложении. Если оно не открылось, скопируйте заявку и вставьте её в письмо.');
    } else {
      msg.append('Для длинной заявки сначала скопируйте текст кнопкой ниже. Затем ', link(href, 'откройте письмо'), ' на info@magritt.ru, вставьте текст и отправьте.');
    }
    msg.append(copy, area);
  };
  if (form && prepareMail) {
    prepareMail.hidden = false;
    prepareMail.addEventListener('click', () => {
      const payload = readLead();
      if (payload) offerEmail(payload, false);
    });
    form.addEventListener('input', () => {
      if (!prepareMail.disabled && msg.textContent) clearMessage();
    });
  }
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn.disabled) return;
    const payload = readLead();
    if (!payload) return;
    if (prepareMail) prepareMail.disabled = true;
    btn.disabled = true;
    const orig = btn.textContent;
    btn.textContent = 'Отправляем...';
    let timeout;
    try {
      const ctrl = new AbortController();
      // The relay reads JSON irrespective of Content-Type. A simple CORS request
      // avoids a separate OPTIONS preflight, which may fail on filtered networks.
      const send = async () => {
        const response = await fetch(LEAD_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: JSON.stringify(payload),
          signal: ctrl.signal
        });
        if (!response.ok) throw new Error('HTTP ' + response.status);
        const result = await response.json();
        if (result.ok !== true) throw new Error('Delivery not confirmed');
      };
      const deadline = new Promise((_, reject) => {
        timeout = setTimeout(() => {
          ctrl.abort();
          reject(new Error('Delivery timeout'));
        }, 15000);
      });
      await Promise.race([send(), deadline]);
      msg.classList.add('ok');
      msg.textContent = 'Заявка отправлена. Свяжемся с вами и пришлём варианты.';
      form.reset();
      paramsBox.hidden = true; params.value = '';
    } catch (err) {
      msg.classList.add('err');
      offerEmail(payload, true);
    } finally {
      clearTimeout(timeout);
      if (prepareMail) prepareMail.disabled = false;
      btn.disabled = false; btn.textContent = orig;
    }
  });
})();

(() => {
  const b = document.getElementById('useSample'), t = document.getElementById('task');
  if (!b || !t) return;
  b.addEventListener('click', () => {
    t.value = ['Нужен: ', 'Локация: ', 'Процессор, RAM, диски: ', 'Интернет-канал, IP: ', 'Удалённая настройка: ', 'Планы по расширению: ', 'Доступ на площадку: ', 'Бюджет: ', 'Цена нужна до: ', 'Запуск не позднее: '].join('\n');
    t.rows = 11;
    t.dispatchEvent(new Event('input', { bubbles: true }));
    document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
  });
})();
