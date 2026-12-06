(function () {
  'use strict';
  const C = window.Campus;
  document.documentElement.classList.add('js');
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- helpers ---------- */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = s => String(s).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const money = n => '\u20B9' + Number(n).toLocaleString('en-IN');

  // Left/right arrow keys move between the buttons of a radio group or tab list.
  function arrowNav(container, selector) {
    container.addEventListener('keydown', e => {
      if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
      const items = $$(selector, container).filter(b => !b.disabled);
      const i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      const next = items[(i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length];
      next.focus();
      next.click();
    });
  }

  // Rebuild part of the page without losing keyboard focus.
  function keepFocus(container, build, selector) {
    const had = container.contains(document.activeElement);
    build();
    if (had) { const t = $(selector, container); if (t) t.focus(); }
  }

  // A segmented radio group. options: [{value, label}]
  function segmented(container, options, value, onSelect, disabled = false) {
    const had = container.contains(document.activeElement);
    container.innerHTML = options.map(o =>
      `<button type="button" role="radio" data-v="${esc(o.value)}" aria-checked="${o.value === value}" tabindex="${o.value === value ? 0 : -1}"${disabled ? ' disabled' : ''}>${esc(o.label)}</button>`
    ).join('');
    $$('button', container).forEach(b => b.addEventListener('click', () => onSelect(b.dataset.v)));
    if (had) { const t = $('[aria-checked="true"]', container); if (t) t.focus(); }
  }

  /* ---------- static tab groups ---------- */
  function initTabs() {
    $$('[data-tabs]').forEach(group => {
      const tabs = $$('[data-tab]', group);
      const panels = $$('[data-panel]', group);
      const list = $('.tablist', group);
      function show(id) {
        tabs.forEach(t => {
          const on = t.dataset.tab === id;
          t.setAttribute('aria-selected', on);
          t.tabIndex = on ? 0 : -1;
        });
        panels.forEach(p => { p.hidden = p.dataset.panel !== id; });
      }
      tabs.forEach(t => t.addEventListener('click', () => show(t.dataset.tab)));
      tabs.forEach(t => { t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1; });
      arrowNav(list, '[data-tab]');
    });
  }

  /* ---------- hero: one call, three behaviours ---------- */
  function initHero() {
    const types = ['TuitionFee', 'HostelFee', 'LibraryFine'];
    const state = { type: 'HostelFee', detail: { TuitionFee: 7, HostelFee: 'Double', LibraryFine: 12 } };

    const typeSeg = $('#hero-type'), param = $('#hero-param'), code = $('#hero-code');
    const runtime = $('#hero-runtime'), method = $('#hero-method'), amount = $('#hero-amount');
    let shown = 0, raf = 0;

    // Animate the number from its old value to the new one.
    function countTo(target) {
      cancelAnimationFrame(raf);
      const from = shown, t0 = performance.now(), dur = 500;
      if (reduceMotion || from === target) { shown = target; amount.textContent = money(target); return; }
      (function tick(now) {
        const k = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        shown = Math.round(from + (target - from) * e);
        amount.textContent = money(shown);
        if (k < 1) raf = requestAnimationFrame(tick); else shown = target;
      })(t0);
    }

    function renderParam() {
      const t = state.type, d = state.detail[t];
      if (t === 'TuitionFee') {
        param.innerHTML = `<label for="p-sem">Semester</label><select id="p-sem">${[1,2,3,4,5,6,7,8].map(n => `<option${n === d ? ' selected' : ''}>${n}</option>`).join('')}</select>`;
        $('#p-sem').addEventListener('change', e => { state.detail[t] = Number(e.target.value); update(); });
      } else if (t === 'HostelFee') {
        param.innerHTML = `<label for="p-room">Room type</label><select id="p-room">${['Single', 'Double', 'Triple'].map(r => `<option${r === d ? ' selected' : ''}>${r}</option>`).join('')}</select>`;
        $('#p-room').addEventListener('change', e => { state.detail[t] = e.target.value; update(); });
      } else {
        param.innerHTML = `<label for="p-days">Days late</label><input id="p-days" type="range" min="0" max="300" value="${d}"><output id="p-out">${d}</output>`;
        $('#p-days').addEventListener('input', e => { state.detail[t] = Number(e.target.value); $('#p-out').textContent = e.target.value; update(); });
      }
    }

    function update() {
      const t = state.type, d = state.detail[t];
      const arg = typeof d === 'string' ? `<span class="s">"${esc(d)}"</span>` : `<span class="n">${d}</span>`;
      code.innerHTML =
        `<span class="t">Fee</span> f = <span class="k">new</span> <span class="t">${t}</span>(${arg});\n` +
        `<span class="hl"><span class="t">double</span> due = f.<span class="m">calculateAmount</span>();</span>`;
      const fee = C.FeeFactory.create(t, { feeId: 'F-0', dueDate: '', studentId: 'S', detail: d });
      runtime.textContent = t;
      method.textContent = `${t}.calculateAmount()`;
      countTo(fee.calculateAmount());
    }

    function renderType() {
      segmented(typeSeg, types.map(t => ({ value: t, label: t })), state.type, v => { state.type = v; renderType(); renderParam(); update(); });
    }
    arrowNav(typeSeg, 'button');
    renderType(); renderParam(); update();
  }

  /* ---------- class explorer ---------- */
  const HIER = {
    users: {
      label: 'Users',
      relations: 'Student, Faculty and Admin inherit from CampusUser. A Student enrols in many Courses; a Course has many Students.',
      root: { name: 'CampusUser', abstract: true, role: 'Abstract base with ID and contact details.',
        attrs: ['userId', 'name', 'email'], methods: [{ n: 'login()' }, { n: 'getDashboard()', abstract: true }] },
      kids: [
        { name: 'Student', role: 'Enrols in courses, views attendance and results.', attrs: ['rollNo'], overrides: ['getDashboard()'] },
        { name: 'Faculty', role: 'Teaches courses, marks attendance, uploads marks.', attrs: ['employeeId'], overrides: ['getDashboard()'] },
        { name: 'Admin', role: 'Manages users, courses, fees and reports.', attrs: ['adminLevel'], overrides: ['getDashboard()'] }
      ]
    },
    fees: {
      label: 'Fees',
      relations: 'TuitionFee, HostelFee and LibraryFine inherit from Fee. A Fee belongs to one Student.',
      root: { name: 'Fee', abstract: true, role: 'Abstract base for tuition, hostel and library charges.',
        attrs: ['feeId', 'dueDate', 'status'], methods: [{ n: 'calculateAmount()', abstract: true }, { n: 'pay()' }] },
      kids: [
        { name: 'TuitionFee', role: 'A fixed semester charge; semester 5 and above adds a lab surcharge.', attrs: ['semester'], overrides: ['calculateAmount()'] },
        { name: 'HostelFee', role: 'Priced by room type: single, double or triple.', attrs: ['roomType'], overrides: ['calculateAmount()'] },
        { name: 'LibraryFine', role: 'A per-day fine for late returns, with a cap.', attrs: ['daysLate'], overrides: ['calculateAmount()'] }
      ]
    },
    notifications: {
      label: 'Notifications',
      relations: 'EmailNotification, SMSNotification and AppNotification inherit from Notification. Sending is triggered by system events.',
      root: { name: 'Notification', abstract: true, role: 'Abstract base for email, SMS and app alerts.',
        attrs: ['message', 'recipient'], methods: [{ n: 'send()', abstract: true }, { n: 'getStatus()' }] },
      kids: [
        { name: 'EmailNotification', role: 'Delivers the message to an email address.', attrs: [], overrides: ['send()'] },
        { name: 'SMSNotification', role: 'Delivers the message as a text to a phone number.', attrs: [], overrides: ['send()'] },
        { name: 'AppNotification', role: 'Delivers the message as a push alert in the mobile app.', attrs: [], overrides: ['send()'] }
      ]
    }
  };

  function initExplorer() {
    const tabs = $('#hier-tabs'), tree = $('#tree'), detail = $('#detail'), relations = $('#relations');
    let hier = 'users', picked = 'CampusUser';

    function renderDetail() {
      const h = HIER[hier], r = h.root;
      const isRoot = picked === r.name;
      const k = isRoot ? null : h.kids.find(x => x.name === picked);
      const own = isRoot ? r : k;

      const ownAttrs = own.attrs.map(a => `<li>- ${esc(a)}</li>`);
      const inhAttrs = isRoot ? [] : r.attrs.map(a => `<li class="inh">- ${esc(a)}<span class="badge">inherited</span></li>`);

      let methods = [];
      if (isRoot) {
        methods = r.methods.map(m => `<li>+ ${esc(m.n)}${m.abstract ? '<span class="badge abs">abstract</span>' : ''}</li>`);
      } else {
        methods = k.overrides.map(n => `<li>+ ${esc(n)}<span class="badge over">overrides</span></li>`);
        r.methods.filter(m => !k.overrides.includes(m.n))
          .forEach(m => methods.push(`<li class="inh">+ ${esc(m.n)}<span class="badge">inherited</span></li>`));
      }

      detail.innerHTML =
        `<h3>${esc(own.name)}<small>${isRoot ? 'abstract class' : 'extends ' + esc(r.name)}</small></h3>` +
        `<p>${esc(own.role)}</p>` +
        `<div class="cols"><div><h4>Attributes</h4><ul>${ownAttrs.concat(inhAttrs).join('') || '<li class="inh">none of its own</li>'}</ul></div>` +
        `<div><h4>Methods</h4><ul>${methods.join('')}</ul></div></div>`;
    }

    function renderTree() {
      const h = HIER[hier], r = h.root;
      const node = (name, sub, abstract) =>
        `<button type="button" class="node${abstract ? ' abstract' : ''}" data-n="${esc(name)}" aria-pressed="${picked === name}"><b>${esc(name)}</b><small>${esc(sub)}</small></button>`;
      keepFocus(tree, () => { tree.innerHTML = node(r.name, 'abstract', true) + '<div class="link" aria-hidden="true"></div>' +
        `<div class="kids">${h.kids.map(k => node(k.name, 'extends ' + r.name, false)).join('')}</div>`; }, '.node[aria-pressed="true"]');
      $$('.node', tree).forEach(b => b.addEventListener('click', () => { picked = b.dataset.n; renderTree(); renderDetail(); }));
      relations.textContent = h.relations;
    }

    function renderTabs() {
      keepFocus(tabs, () => { tabs.innerHTML = Object.entries(HIER).map(([id, h]) =>
        `<button type="button" role="tab" data-id="${id}" aria-selected="${id === hier}" tabindex="${id === hier ? 0 : -1}">${h.label}</button>`).join(''); }, '[aria-selected="true"]');
      $$('button', tabs).forEach(b => b.addEventListener('click', () => {
        hier = b.dataset.id; picked = HIER[hier].root.name; renderTabs(); renderTree(); renderDetail();
      }));
    }
    arrowNav(tabs, 'button');
    renderTabs(); renderTree(); renderDetail();
  }

  /* ---------- use cases and polymorphic dashboards ---------- */
  function initUseCases() {
    const cases = ['Login / authenticate', 'View timetable', 'Enrol in course', 'View attendance and results', 'Pay fees',
      'Mark attendance', 'Upload marks', 'Manage users', 'Manage courses', 'Send notifications', 'Generate reports'];
    const roles = {
      Student: { make: () => new C.Student('S-2301', 'Demo Student', 'student@utu.example', 'CE-2301'),
                 ctor: 'new Student("S-2301", "Demo Student", email, "CE-2301")', cases: [0, 1, 2, 3, 4] },
      Faculty: { make: () => new C.Faculty('F-017', 'Demo Faculty', 'faculty@utu.example', 'EMP-017'),
                 ctor: 'new Faculty("F-017", "Demo Faculty", email, "EMP-017")', cases: [0, 1, 5, 6] },
      Admin:   { make: () => new C.Admin('A-001', 'Demo Admin', 'admin@utu.example', 2),
                 ctor: 'new Admin("A-001", "Demo Admin", email, 2)', cases: [0, 7, 8, 9, 10] }
    };
    let role = 'Student';
    const seg = $('#role-seg'), list = $('#uc-list'), code = $('#uc-code'), out = $('#uc-out');

    function render() {
      const r = roles[role], user = r.make(), dash = user.getDashboard();
      segmented(seg, Object.keys(roles).map(k => ({ value: k, label: k })), role, v => { role = v; render(); });
      list.innerHTML = cases.map((c, i) => `<li class="${r.cases.includes(i) ? 'on' : ''}">${esc(c)}</li>`).join('');
      code.innerHTML =
        `<span class="t">CampusUser</span> u = <span class="k">new</span> <span class="t">${role}</span>${esc(r.ctor.replace('new ' + role, ''))};\n` +
        `u.<span class="m">login</span>();\n` +
        `<span class="hl">u.<span class="m">getDashboard</span>();   <span class="c">// ${role}'s version runs</span></span>`;
      out.innerHTML = `<p><strong>login()</strong> ${esc(user.login())}</p><strong>${esc(dash.title)}</strong><ul>${dash.items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>`;
    }
    arrowNav(seg, 'button');
    render();
  }

  /* ---------- fee payment walkthrough ---------- */
  function initPayment() {
    const student = new C.Student('S-2301', 'Demo Student', 'demo.student@utu.example', 'CE-2301');
    const recipients = { Email: student.email, SMS: '+91 90000 00000', App: 'app://' + student.userId };
    const specs = [['TuitionFee', 7, '20 Dec 2026'], ['HostelFee', 'Double', '20 Dec 2026'], ['LibraryFine', 12, '5 Dec 2026']];
    const shortLabels = ['Pick fee', 'Ask for amount', 'Class answers', 'Pay', 'Confirm and receipt', 'Send message', 'Mark paid'];

    const feesEl = $('#sim-fees'), chanEl = $('#sim-channel'), stepsEl = $('#sim-steps');
    const logEl = $('#sim-log'), recEl = $('#sim-receipt');
    const nextBtn = $('#sim-next'), allBtn = $('#sim-all'), resetBtn = $('#sim-reset');

    let st;
    function fresh(sel = 0, channel = 'Email') {
      st = {
        sel, channel, step: 0, logs: [], receipt: null, pending: null, amount: null,
        shownLogs: 0, shownSteps: 0, receiptShown: false,
        fees: specs.map(([t, d, due], i) => C.FeeFactory.create(t, { feeId: 'F-10' + (i + 1), dueDate: due, studentId: student.userId, detail: d })),
        notifier: new C.Notifier(channel), service: new C.PaymentService()
      };
      const s = st;
      s.service.subscribe(ev => {
        s.pending = s.notifier.prepare(recipients[s.channel],
          `Payment of ${money(ev.receipt.amount)} received for ${ev.receipt.feeId}. Receipt ${ev.receipt.id}.`);
      });
    }

    const steps = [
      { html: 'Student picks a pending fee',
        run: s => [{ t: `Picked ${s.fees[s.sel].feeId}: a ${s.fees[s.sel].constructor.name}, status ${s.fees[s.sel].status}` }] },
      { html: 'System asks the <code>Fee</code> for its amount: <code>calculateAmount()</code>',
        run: s => [{ t: 'f.calculateAmount()' },
                   { t: `f is declared as Fee but really is a ${s.fees[s.sel].constructor.name}, so that version runs.`, cls: 'hit' }] },
      { html: 'The real fee class answers with its own amount',
        run: s => { s.amount = s.fees[s.sel].calculateAmount();
          return [{ t: `${s.fees[s.sel].constructor.name}.calculateAmount() returned ${money(s.amount)}`, cls: 'hit' }]; } },
      { html: 'Student pays',
        run: s => [{ t: `Student pays ${money(s.amount)}` }] },
      { html: 'System confirms the payment and makes a receipt',
        run: s => { s.receipt = s.service.confirm(s.fees[s.sel]);
          return [{ t: 'Payment confirmed' }, { t: `Receipt ${s.receipt.id} created` },
                  { t: `The payment is announced, so a ${s.channel} message is prepared`, cls: 'hit' }]; } },
      { html: '<code>send()</code> tells the student by Email, SMS or App',
        run: s => [{ t: `${s.pending.constructor.name}.send()`, cls: 'hit' }, { t: s.pending.send() }, { t: `Message status: ${s.pending.getStatus()}`, cls: 'muted' }] },
      { html: 'Fee is marked Paid',
        run: s => { const f = s.fees[s.sel], before = f.status; f.pay(); return [{ t: `${f.feeId} changed from ${before} to ${f.status}` }]; } }
    ];

    function advance() {
      if (st.step >= steps.length) return;
      st.logs.push(...steps[st.step].run(st));
      st.step++;
      render();
    }

    function render() {
      // fees
      const hadFee = feesEl.contains(document.activeElement);
      feesEl.innerHTML = st.fees.map((f, i) => {
        const showAmt = i === st.sel && st.step >= 3;
        return `<button type="button" class="fee" role="radio" aria-checked="${i === st.sel}" data-i="${i}"${st.step > 0 ? ' disabled' : ''}>
          <span class="what">${esc(f.constructor.name)}</span>
          <span class="id">${esc(f.feeId)} &middot; due ${esc(f.dueDate)} &middot; <span class="status ${f.status === 'Paid' ? 'paid' : ''}">${esc(f.status)}</span></span>
          <span class="amt ${showAmt ? 'known' : ''}">${showAmt ? money(st.amount) : 'worked out when asked'}</span></button>`;
      }).join('');
      $$('.fee', feesEl).forEach(b => b.addEventListener('click', () => { st.sel = Number(b.dataset.i); render(); }));
      if (hadFee) { const t = $('.fee[aria-checked="true"]', feesEl); if (t && !t.disabled) t.focus(); }

      // channel (locked once the message has been prepared)
      segmented(chanEl, ['Email', 'SMS', 'App'].map(c => ({ value: c, label: c })), st.channel,
        v => { st.channel = v; st.notifier.setChannel(v); render(); }, st.step >= 5);

      // steps: only the newest finished step gets the pop animation
      stepsEl.innerHTML = steps.map((s, i) => {
        const cls = i < st.step ? 'done' : i === st.step ? 'now' : '';
        const just = i === st.step - 1 && st.step > st.shownSteps ? ' just' : '';
        return `<li class="${cls}${just}"${i === st.step ? ' aria-current="step"' : ''}>${s.html}</li>`;
      }).join('');
      st.shownSteps = st.step;

      // log: only new lines slide in
      logEl.innerHTML = st.logs.length
        ? st.logs.map((l, i) => `<p class="${l.cls || ''}${i >= st.shownLogs ? ' new' : ''}">&gt; ${esc(l.t)}</p>`).join('')
        : '<p class="muted">Press the first step to start.</p>';
      st.shownLogs = st.logs.length;
      logEl.scrollTop = logEl.scrollHeight;

      // receipt drops in once
      if (st.receipt && st.step >= 5) {
        recEl.hidden = false;
        recEl.className = 'receipt' + (st.receiptShown ? '' : ' enter');
        st.receiptShown = true;
        recEl.innerHTML = `<h4>Receipt ${esc(st.receipt.id)}</h4><dl>
          <dt>Fee</dt><dd>${esc(st.receipt.feeId)} (${esc(st.receipt.type)})</dd>
          <dt>Amount</dt><dd>${money(st.receipt.amount)}</dd>
          <dt>Student</dt><dd>${esc(student.name)}, ${esc(student.rollNo)}</dd>
          <dt>Told by</dt><dd>${st.step >= 6 ? esc(st.channel) : 'not yet sent'}</dd></dl>`;
      } else { recEl.hidden = true; st.receiptShown = false; }

      // buttons
      const done = st.step >= steps.length;
      nextBtn.disabled = done; allBtn.disabled = done;
      nextBtn.textContent = done ? 'Payment complete' : `Step ${st.step + 1}: ${shortLabels[st.step]}`;
    }

    nextBtn.addEventListener('click', advance);
    allBtn.addEventListener('click', () => { while (st.step < steps.length) { st.logs.push(...steps[st.step].run(st)); st.step++; } render(); });
    resetBtn.addEventListener('click', () => { fresh(st.sel, st.channel); render(); });
    arrowNav(chanEl, 'button');
    arrowNav(feesEl, '.fee');
    fresh(); render();
  }

  /* ---------- layers ---------- */
  function initLayers() {
    const layers = [
      { name: 'Presentation layer', text: 'What people see: web and mobile screens for students, faculty, staff and administrators.',
        chips: ['Student dashboard', 'Faculty dashboard', 'Admin console'] },
      { name: 'Business logic layer', text: 'The rules: enrolment, attendance, fees and notifications, using inherited and overridden methods.',
        chips: ['CampusUser and subclasses', 'Fee classes', 'Notification classes', 'PaymentService'] },
      { name: 'Data layer', text: 'Where information is kept: users, courses, fees, attendance and notifications.',
        chips: ['users', 'courses', 'fees', 'attendance', 'notifications'] }
    ];
    $('#layers').innerHTML = layers.map((l, i) =>
      `<div class="layer" style="--i:${i}"><b>${esc(l.name)}</b><p>${esc(l.text)}</p>
       <span class="chips">${l.chips.map(c => `<code>${esc(c)}</code>`).join('')}</span></div>`).join('');
  }

  /* ---------- scroll reveal ---------- */
  function initReveal() {
    const els = $$('main section:not(.hero) .wrap > *');
    els.forEach((el, i) => { el.classList.add('reveal'); el.style.transitionDelay = (i % 3) * 70 + 'ms'; });
    if (reduceMotion || !('IntersectionObserver' in window)) { els.forEach(el => el.classList.add('in')); return; }
    const io = new IntersectionObserver(entries => entries.forEach(en => {
      if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
    }), { threshold: 0.12 });
    els.forEach(el => io.observe(el));
  }

  /* ---------- quality checks ---------- */

  // Defined here, not in model.js: adding a fee type must not require editing existing code.
  class ExamFee extends C.Fee {
    constructor(feeId, dueDate, studentId, papers) { super(feeId, dueDate, studentId); this._papers = papers; }
    calculateAmount() { return 500 * this._papers; }
  }

  function buildTests() {
    const tests = [];
    const add = (g, n, f) => tests.push({ g, n, f });
    const eq = (a, b) => { if (a !== b) throw new Error(`expected ${b}, got ${a}`); };
    const throws = f => { try { f(); } catch (e) { return; } throw new Error('expected an error'); };
    const mk = (t, d) => C.FeeFactory.create(t, { feeId: 'T', dueDate: '', studentId: 'S', detail: d });
    const U = 'Each class gives the right result';

    add(U, 'TuitionFee, semester 3, returns \u20B942,500', () => eq(mk('TuitionFee', 3).calculateAmount(), 42500));
    add(U, 'TuitionFee, semester 7, adds the lab surcharge', () => eq(mk('TuitionFee', 7).calculateAmount(), 46500));
    add(U, 'HostelFee prices Single, Double and Triple rooms', () => {
      eq(mk('HostelFee', 'Single').calculateAmount(), 38000);
      eq(mk('HostelFee', 'Double').calculateAmount(), 28000);
      eq(mk('HostelFee', 'Triple').calculateAmount(), 21000);
    });
    add(U, 'HostelFee rejects an unknown room type', () => throws(() => mk('HostelFee', 'Penthouse').calculateAmount()));
    add(U, 'LibraryFine charges per day late', () => eq(mk('LibraryFine', 12).calculateAmount(), 60));
    add(U, 'LibraryFine is capped', () => eq(mk('LibraryFine', 300).calculateAmount(), 1000));
    add(U, 'Each notification channel writes its own message', () => {
      const send = ch => C.NotificationFactory.create(ch, { recipient: 'r', message: 'm' });
      const e = send('Email'), s = send('SMS'), a = send('App');
      eq(e.getStatus(), 'Created');
      if (!e.send().startsWith('Email to')) throw new Error('email format');
      if (!s.send().startsWith('SMS to')) throw new Error('sms format');
      if (!a.send().startsWith('Push to')) throw new Error('app format');
      eq(e.getStatus(), 'Sent');
    });

    const P = 'One call works on every subclass';
    C.FeeFactory.types().forEach(t => add(P, `${t} answers calculateAmount() through a Fee reference`, () => {
      const f = C.FeeFactory.create(t, C.FeeFactory.sample(t));
      if (!(f instanceof C.Fee)) throw new Error('not a Fee');
      if (!C.validateAmount(f.calculateAmount())) throw new Error('amount must be a positive number');
    }));
    C.NotificationFactory.types().forEach(t => add(P, `${t} answers send() through a Notification reference`, () => {
      const n = C.NotificationFactory.create(t, C.NotificationFactory.sample(t));
      if (!(n instanceof C.Notification)) throw new Error('not a Notification');
      if (typeof n.send() !== 'string') throw new Error('send() must return text');
    }));
    add(P, 'Abstract base classes cannot be instantiated', () => {
      throws(() => new C.Fee('x', '', 's'));
      throws(() => new C.Notification('r', 'm'));
      throws(() => new C.CampusUser('u', 'n', 'e'));
    });

    const L = 'Every fee behaves like a Fee';
    C.FeeFactory.types().forEach(t => add(L, `${t} can be paid once and only once`, () => {
      const f = C.FeeFactory.create(t, C.FeeFactory.sample(t));
      eq(f.status, 'Pending');
      f.pay();
      eq(f.status, 'Paid');
      throws(() => f.pay());
    }));

    const V = 'Input checks';
    add(V, 'Course codes: CE301 passes; ce-3 and CE30 fail', () => {
      eq(C.validateCourseCode('CE301'), true);
      eq(C.validateCourseCode('ce-3'), false);
      eq(C.validateCourseCode('CE30'), false);
    });
    add(V, 'Payment amounts must be positive numbers', () => {
      eq(C.validateAmount(60), true);
      eq(C.validateAmount(-5), false);
      eq(C.validateAmount(NaN), false);
      eq(C.validateAmount('60'), false);
    });
    add(V, 'Email addresses need a name, an @ and a domain', () => {
      eq(C.validateEmail('a@utu.example'), true);
      eq(C.validateEmail('a@'), false);
    });

    const S = 'Who may do what';
    add(S, 'Students can pay fees but cannot manage users', () => { eq(C.canAccess('Student', 'payFees'), true); eq(C.canAccess('Student', 'manageUsers'), false); });
    add(S, 'Faculty can upload marks but cannot pay fees', () => { eq(C.canAccess('Faculty', 'uploadMarks'), true); eq(C.canAccess('Faculty', 'payFees'), false); });
    add(S, 'Admins can generate reports', () => eq(C.canAccess('Admin', 'generateReports'), true));
    add(S, 'Unknown roles get nothing', () => eq(C.canAccess('Visitor', 'login'), false));

    return tests;
  }

  function initQuality() {
    const out = $('#qa-out'), status = $('#qa-status'), runBtn = $('#qa-run'), addBtn = $('#qa-add');

    function run() {
      const tests = buildTests();
      const groups = new Map();
      let passed = 0, idx = 0;
      tests.forEach(t => {
        let err = null;
        try { t.f(); passed++; } catch (e) { err = e.message; }
        if (!groups.has(t.g)) groups.set(t.g, []);
        groups.get(t.g).push({ n: t.n, err });
      });
      out.innerHTML = [...groups].map(([g, items]) =>
        `<div class="qa-group"><h3>${esc(g)}</h3><ul>${items.map(i =>
          `<li class="${i.err ? 'fail' : 'pass'}" style="animation-delay:${(idx++) * 35}ms"><span class="mark" role="img" aria-label="${i.err ? 'failed' : 'passed'}">${i.err ? '\u2717' : '\u2713'}</span><span>${esc(i.n)}${i.err ? `<br><span class="why">${esc(i.err)}</span>` : ''}</span></li>`).join('')}</ul></div>`).join('');
      status.innerHTML = `<span class="qa-summary">${passed} of ${tests.length} checks passed</span> across ${C.FeeFactory.types().length} fee types.` +
        (C.FeeFactory.has('ExamFee') ? ' ExamFee was added without editing any existing class, and the same checks covered it.' : '');
    }

    function toggleExam() {
      if (C.FeeFactory.has('ExamFee')) {
        C.FeeFactory.unregister('ExamFee');
        addBtn.textContent = 'Add ExamFee';
      } else {
        C.FeeFactory.register('ExamFee',
          o => new ExamFee(o.feeId, o.dueDate, o.studentId, Number(o.detail)),
          { feeId: 'F-900', dueDate: '2027-01-10', studentId: 'S-2301', detail: 3 });
        addBtn.textContent = 'Remove ExamFee';
      }
      run();
    }

    runBtn.addEventListener('click', run);
    addBtn.addEventListener('click', toggleExam);
  }

  /* ---------- go ---------- */
  initTabs();
  initHero();
  initExplorer();
  initUseCases();
  initPayment();
  initLayers();
  initQuality();
  initReveal();
})();
