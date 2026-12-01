/* ============================================================================
   Velt Noir — scroll reveals, stat counters, booking modal
   ============================================================================ */

/* -------- Scroll reveals -------- */
(function () {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });
  document.querySelectorAll('.reveal, .reveal-stagger').forEach(el => observer.observe(el));
})();

/* -------- Stat counter -------- */
(function () {
  const counters = document.querySelectorAll('[data-count]');
  if (!counters.length) return;
  const counterObs = new IntersectionObserver((entries) => {
    entries.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target;
      const target = +el.dataset.count;
      const dur = 1400;
      const start = performance.now();
      function tick(t) {
        const p = Math.min(1, (t - start) / dur);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
      counterObs.unobserve(el);
    });
  }, { threshold: 0.5 });
  counters.forEach(c => counterObs.observe(c));
})();

/* -------- Booking modal HTML (injected) -------- */
const BOOKING_MODAL_HTML = `
<div class="modal-backdrop" id="booking-modal" aria-hidden="true" role="dialog" aria-modal="true" aria-labelledby="booking-title">
  <div class="modal">
    <button type="button" class="modal-close" data-close-booking aria-label="Close">✕</button>
    <div class="modal-body">

      <div class="modal-stepper" id="modal-stepper">
        <div class="dot active" data-dot="1"></div>
        <div class="dot" data-dot="2"></div>
        <div class="dot" data-dot="3"></div>
        <div class="dot" data-dot="4"></div>
      </div>

      <div class="modal-step active" data-step="1">
        <div class="modal-eyebrow" id="pay-eyebrow">Step 1 of 3 · Secure payment</div>
        <h3 class="modal-title" id="booking-title">A <span class="grad">€59</span> fee secures your slot.</h3>
        <p class="modal-sub" id="pay-sub">The consultation fee is required to confirm the booking. It is fully credited against any package you choose afterwards. Choose a date and time in the next step.</p>

        <div class="pay-summary">
          <div>
            <div class="label" id="plan-label">Consultation · 45 minutes</div>
          </div>
          <div class="amount"><span class="cur">€</span><span id="pay-amount">59</span></div>
        </div>

        <div class="pay-brands">
          <span class="brand">Visa</span>
          <span class="brand">Mastercard</span>
          <span class="brand">Amex</span>
          <span class="brand">Apple Pay</span>
        </div>

        <form id="pay-form" novalidate>
          <div class="form-row">
            <label class="form-label" for="pay-name">Cardholder name</label>
            <input class="form-input" type="text" id="pay-name" placeholder="FIRST LAST" autocomplete="cc-name" required>
          </div>
          <div class="form-row">
            <label class="form-label" for="pay-number">Card number</label>
            <input class="form-input" type="text" id="pay-number" placeholder="4242 4242 4242 4242" inputmode="numeric" autocomplete="cc-number" required>
          </div>
          <div class="form-row row-split">
            <div>
              <label class="form-label" for="pay-exp">Expiry</label>
              <input class="form-input" type="text" id="pay-exp" placeholder="MM / YY" inputmode="numeric" autocomplete="cc-exp" required>
            </div>
            <div>
              <label class="form-label" for="pay-cvv">CVV</label>
              <input class="form-input" type="text" id="pay-cvv" placeholder="•••" inputmode="numeric" autocomplete="cc-csc" required>
            </div>
          </div>
          <div class="form-row">
            <label class="form-label" for="pay-email">Email for confirmation</label>
            <input class="form-input" type="email" id="pay-email" placeholder="you@domain.com" autocomplete="email" required>
          </div>

          <p class="pay-notice">Demonstration flow. No real charge is made — this environment does not process real payments. Any 16-digit number with a future expiry and a 3-digit CVV will be accepted.</p>

          <button type="submit" class="btn primary btn-wide" id="pay-submit">
            <span class="btn-label">Pay €59 &amp; continue</span>
            <span class="arrow">→</span>
          </button>
        </form>
      </div>

      <div class="modal-step" data-step="2">
        <div class="modal-eyebrow">Step 2 of 3 · Choose a date</div>
        <h3 class="modal-title">Pick a day that <span class="grad">suits you</span>.</h3>
        <p class="modal-sub">Bookings are available Monday to Friday. Our specialist will reach out via email before the session.</p>

        <div class="cal">
          <div class="cal-head">
            <div class="cal-month" id="cal-month-label">—</div>
            <div class="cal-nav">
              <button type="button" id="cal-prev" aria-label="Previous month">‹</button>
              <button type="button" id="cal-next" aria-label="Next month">›</button>
            </div>
          </div>
          <div class="cal-weekdays">
            <div>Mon</div><div>Tue</div><div>Wed</div><div>Thu</div><div>Fri</div><div>Sat</div><div>Sun</div>
          </div>
          <div class="cal-grid" id="cal-grid"></div>
        </div>
      </div>

      <div class="modal-step" data-step="3">
        <div class="modal-eyebrow">Step 3 of 3 · Choose a time</div>
        <h3 class="modal-title">An <span class="grad">available</span> slot.</h3>
        <p class="modal-sub">Each session lasts 45 minutes. All times are Europe / Bucharest.</p>

        <div class="pick-summary">
          <div class="k">Selected date</div>
          <div class="v" id="sel-date-label">—</div>
        </div>

        <div class="slots" id="slots-grid"></div>

        <button type="button" class="btn primary btn-wide" id="confirm-slot" disabled>
          <span class="btn-label">Confirm booking</span>
          <span class="arrow">→</span>
        </button>
      </div>

      <div class="modal-step" data-step="4">
        <div class="success-mark" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M5 12l5 5 9-10" /></svg>
        </div>
        <h3 class="modal-title" id="confirm-title" style="text-align:center;">Your slot is <span class="grad">confirmed</span>.</h3>
        <p class="modal-sub" id="confirm-sub" style="text-align:center; margin-left:auto; margin-right:auto;">A confirmation and a calendar invite have been sent to your email. Our specialist will reach out shortly before the call.</p>

        <div class="success-detail" id="row-plan" style="display:none;">
          <span class="k">Package</span>
          <span class="v" id="final-plan">—</span>
        </div>
        <div class="success-detail" id="row-when">
          <span class="k">Date &amp; time</span>
          <span class="v" id="final-when">—</span>
        </div>
        <div class="success-detail">
          <span class="k">Email</span>
          <span class="v" id="final-email">—</span>
        </div>
        <div class="success-detail">
          <span class="k">Reference</span>
          <span class="v" id="final-ref">—</span>
        </div>

        <button type="button" class="btn primary btn-wide" data-close-booking style="margin-top:14px;">
          <span class="btn-label">Close</span>
        </button>
      </div>

    </div>
  </div>
</div>`;

/* -------- Booking modal -------- */
(function () {
  // Inject modal if it isn't already on the page
  if (!document.getElementById('booking-modal')) {
    const host = document.createElement('div');
    host.innerHTML = BOOKING_MODAL_HTML.trim();
    document.body.appendChild(host.firstChild);
  }

  const modal = document.getElementById('booking-modal');
  if (!modal) return;

  const steps = modal.querySelectorAll('.modal-step');
  const stepper = document.getElementById('modal-stepper');
  const dots = stepper.querySelectorAll('.dot');
  const paySubmit = document.getElementById('pay-submit');
  let currentStep = 1;
  let currentFlow = 'consultation';
  let currentPlan = 'Consultation';
  let currentPrice = 59;
  let selectedDate = null;
  let selectedSlot = null;

  function fmtPrice(p) { return p.toLocaleString('en-US').replace(/,/g, ' '); }

  function openModal(trigger) {
    const data = trigger ? trigger.dataset : {};
    const plan = data.plan || 'Consultation';
    const price = +(data.price) || 59;
    const flow = data.flow === 'package' ? 'package' : 'consultation';
    currentFlow = flow;
    currentPlan = plan;
    currentPrice = price;
    const priceStr = fmtPrice(price);
    const isPkg = flow === 'package';

    if (isPkg) {
      document.getElementById('plan-label').textContent = `${plan} package`;
      document.getElementById('booking-title').innerHTML = `Confirm your <span class="grad">${plan}</span> order.`;
      document.getElementById('pay-sub').textContent = `Secure payment for the ${plan} package. Your specialist will reach out within 24 hours to onboard you and coordinate any included sessions.`;
      document.getElementById('pay-eyebrow').textContent = 'Step 1 of 2 · Secure payment';
      paySubmit.querySelector('.btn-label').textContent = `Pay €${priceStr} & confirm order`;
    } else {
      document.getElementById('plan-label').textContent = plan === 'Consultation' ? 'Consultation · 45 minutes' : `${plan} · deposit · 45 minutes`;
      document.getElementById('booking-title').innerHTML = `A <span class="grad">€${priceStr}</span> fee secures your slot.`;
      document.getElementById('pay-sub').textContent = 'The consultation fee is required to confirm the booking. It is fully credited against any package you choose afterwards. Choose a date and time in the next step.';
      document.getElementById('pay-eyebrow').textContent = 'Step 1 of 3 · Secure payment';
      paySubmit.querySelector('.btn-label').textContent = `Pay €${priceStr} & continue`;
    }
    document.getElementById('pay-amount').textContent = priceStr;

    dots.forEach(d => {
      const i = +d.dataset.dot;
      if (i === 2 || i === 3) d.style.display = isPkg ? 'none' : '';
    });

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    goStep(1);
  }
  function closeModal() {
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }
  function goStep(n) {
    currentStep = n;
    steps.forEach(s => s.classList.toggle('active', +s.dataset.step === n));
    dots.forEach(d => {
      const i = +d.dataset.dot;
      d.classList.toggle('done', i < n);
      d.classList.toggle('active', i === n);
    });
  }

  document.querySelectorAll('[data-open-booking]').forEach(b => {
    b.addEventListener('click', (e) => { e.preventDefault(); openModal(b); });
  });
  document.querySelectorAll('[data-close-booking]').forEach(b => {
    b.addEventListener('click', closeModal);
  });
  modal.addEventListener('click', (e) => { if (e.target === modal) closeModal(); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.classList.contains('open')) closeModal();
  });

  /* -------- Input masks -------- */
  const numEl = document.getElementById('pay-number');
  numEl.addEventListener('input', () => {
    const digits = numEl.value.replace(/\D/g, '').slice(0, 19);
    numEl.value = digits.replace(/(.{4})/g, '$1 ').trim();
  });
  const expEl = document.getElementById('pay-exp');
  expEl.addEventListener('input', () => {
    const d = expEl.value.replace(/\D/g, '').slice(0, 4);
    expEl.value = d.length > 2 ? `${d.slice(0,2)} / ${d.slice(2)}` : d;
  });
  const cvvEl = document.getElementById('pay-cvv');
  cvvEl.addEventListener('input', () => {
    cvvEl.value = cvvEl.value.replace(/\D/g, '').slice(0, 4);
  });

  /* -------- Payment submit -------- */
  const payForm = document.getElementById('pay-form');
  payForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const number = numEl.value.replace(/\s/g, '');
    const [mm, yy] = expEl.value.split('/').map(s => s && s.trim());
    const cvv = cvvEl.value;
    const name = document.getElementById('pay-name').value.trim();
    const email = document.getElementById('pay-email').value.trim();

    const now = new Date();
    const yearNow = now.getFullYear() % 100;
    const monthNow = now.getMonth() + 1;
    const mmNum = +mm, yyNum = +yy;

    if (!/^\d{12,19}$/.test(number)) return flag('pay-number');
    if (!(mmNum >= 1 && mmNum <= 12)) return flag('pay-exp');
    if (!(yyNum > yearNow || (yyNum === yearNow && mmNum >= monthNow))) return flag('pay-exp');
    if (!/^\d{3,4}$/.test(cvv)) return flag('pay-cvv');
    if (!name) return flag('pay-name');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return flag('pay-email');

    const origLabel = paySubmit.querySelector('.btn-label').textContent;
    paySubmit.disabled = true;
    paySubmit.querySelector('.btn-label').innerHTML = 'Processing payment <span class="spinner"></span>';
    paySubmit.querySelector('.arrow').style.opacity = '0';

    setTimeout(() => {
      paySubmit.querySelector('.btn-label').textContent = origLabel;
      paySubmit.querySelector('.arrow').style.opacity = '1';
      paySubmit.disabled = false;
      if (currentFlow === 'package') {
        finalizePackage();
      } else {
        goStep(2);
        renderCalendar();
      }
    }, 1600);
  });
  function flag(id) {
    const el = document.getElementById(id);
    el.style.borderColor = '#d05a5a';
    el.focus();
    setTimeout(() => { el.style.borderColor = ''; }, 2000);
  }

  function finalizePackage() {
    const email = document.getElementById('pay-email').value.trim();
    const ref = 'VLT-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    document.getElementById('row-when').style.display = 'none';
    document.getElementById('row-plan').style.display = '';
    document.getElementById('final-plan').textContent = `${currentPlan} · €${fmtPrice(currentPrice)}`;
    document.getElementById('final-email').textContent = email || '—';
    document.getElementById('final-ref').textContent = ref;
    document.getElementById('confirm-title').innerHTML = 'Your order is <span class="grad">confirmed</span>.';
    document.getElementById('confirm-sub').textContent = 'A receipt has been sent to your email. Our specialist will reach out within 24 hours to onboard you and schedule any included sessions.';
    goStep(4);
  }

  /* -------- Calendar -------- */
  const monthNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  let viewYear, viewMonth;
  const todayDate = new Date(); todayDate.setHours(0,0,0,0);
  const maxDate = new Date(todayDate); maxDate.setMonth(maxDate.getMonth() + 3);

  function renderCalendar() {
    if (viewYear == null) { viewYear = todayDate.getFullYear(); viewMonth = todayDate.getMonth(); }
    const first = new Date(viewYear, viewMonth, 1);
    const last = new Date(viewYear, viewMonth + 1, 0);
    const startOffset = (first.getDay() + 6) % 7;
    document.getElementById('cal-month-label').textContent = `${monthNames[viewMonth]} ${viewYear}`;

    const grid = document.getElementById('cal-grid');
    grid.innerHTML = '';
    for (let i = 0; i < startOffset; i++) {
      const d = document.createElement('div');
      d.className = 'cal-day empty';
      grid.appendChild(d);
    }
    for (let day = 1; day <= last.getDate(); day++) {
      const d = new Date(viewYear, viewMonth, day);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cal-day';
      btn.textContent = day;
      const dow = d.getDay();
      const past = d < todayDate;
      const weekend = dow === 0 || dow === 6;
      const future = d > maxDate;
      if (past || weekend || future) btn.disabled = true;
      if (+d === +todayDate) btn.classList.add('today');
      if (selectedDate && +d === +selectedDate) btn.classList.add('selected');
      btn.addEventListener('click', () => {
        selectedDate = d;
        renderCalendar();
        setTimeout(() => { goStep(3); renderSlots(); }, 280);
      });
      grid.appendChild(btn);
    }

    document.getElementById('cal-prev').disabled = (viewYear === todayDate.getFullYear() && viewMonth === todayDate.getMonth());
    document.getElementById('cal-next').disabled = (viewYear === maxDate.getFullYear() && viewMonth === maxDate.getMonth());
  }
  document.getElementById('cal-prev').addEventListener('click', () => {
    viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    renderCalendar();
  });
  document.getElementById('cal-next').addEventListener('click', () => {
    viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    renderCalendar();
  });

  /* -------- Slots -------- */
  const confirmBtn = document.getElementById('confirm-slot');
  function renderSlots() {
    const grid = document.getElementById('slots-grid');
    grid.innerHTML = '';
    const times = ['10:00','11:00','12:00','13:00','14:00','15:00','16:00','17:00','18:00','19:00'];
    const seed = selectedDate.getDate() + selectedDate.getMonth() * 31;
    const taken = new Set([ times[(seed * 3) % times.length], times[(seed * 7 + 2) % times.length] ]);

    const dateStr = selectedDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    document.getElementById('sel-date-label').textContent = dateStr;

    selectedSlot = null;
    confirmBtn.disabled = true;

    times.forEach(t => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot';
      b.textContent = t;
      if (taken.has(t)) b.disabled = true;
      b.addEventListener('click', () => {
        grid.querySelectorAll('.slot').forEach(s => s.classList.remove('selected'));
        b.classList.add('selected');
        selectedSlot = t;
        confirmBtn.disabled = false;
      });
      grid.appendChild(b);
    });
  }

  confirmBtn.addEventListener('click', () => {
    const email = document.getElementById('pay-email').value.trim();
    const dateStr = selectedDate.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const ref = 'VLT-' + Math.random().toString(36).slice(2, 8).toUpperCase();
    document.getElementById('row-plan').style.display = 'none';
    document.getElementById('row-when').style.display = '';
    document.getElementById('final-when').textContent = `${dateStr} · ${selectedSlot}`;
    document.getElementById('final-email').textContent = email || '—';
    document.getElementById('final-ref').textContent = ref;
    document.getElementById('confirm-title').innerHTML = 'Your slot is <span class="grad">confirmed</span>.';
    document.getElementById('confirm-sub').textContent = 'A confirmation and a calendar invite have been sent to your email. Our specialist will reach out shortly before the call.';
    goStep(4);
  });
})();
