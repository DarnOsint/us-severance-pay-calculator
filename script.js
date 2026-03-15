/**
 * Severance Pay Calculator USA 2025
 * All calculations are client-side. No data leaves your browser.
 *
 * DISCLAIMER: No US federal law requires severance pay. These estimates
 * reflect typical industry standards — not legal guarantees.
 */

'use strict';

/* ============================================================
   DATA — 2025 US Severance Standards
   ============================================================ */

/**
 * Weeks of severance per year of service, by industry.
 * Sources: SHRM, Challenger Gray & Christmas, BLS 2024-2025 data.
 */
const INDUSTRY_RATES = {
  tech:          { label: 'Technology / Software',          weeksPerYear: 2.0,  lowMultiplier: 0.6, highMultiplier: 1.5 },
  finance:       { label: 'Finance / Banking / Insurance',  weeksPerYear: 2.0,  lowMultiplier: 0.6, highMultiplier: 1.5 },
  healthcare:    { label: 'Healthcare / Pharma / Biotech',  weeksPerYear: 1.5,  lowMultiplier: 0.6, highMultiplier: 1.4 },
  manufacturing: { label: 'Manufacturing / Engineering',    weeksPerYear: 1.5,  lowMultiplier: 0.6, highMultiplier: 1.3 },
  retail:        { label: 'Retail / E-Commerce',            weeksPerYear: 1.0,  lowMultiplier: 0.5, highMultiplier: 1.2 },
  hospitality:   { label: 'Hospitality / Food Service',     weeksPerYear: 1.0,  lowMultiplier: 0.5, highMultiplier: 1.0 },
  media:         { label: 'Media / Marketing / Advertising',weeksPerYear: 1.5,  lowMultiplier: 0.5, highMultiplier: 1.3 },
  education:     { label: 'Education / Nonprofit',          weeksPerYear: 1.25, lowMultiplier: 0.5, highMultiplier: 1.2 },
  government:    { label: 'Government / Public Sector',     weeksPerYear: 1.5,  lowMultiplier: 0.75, highMultiplier: 1.2 },
  legal:         { label: 'Legal / Professional Services',  weeksPerYear: 1.75, lowMultiplier: 0.6, highMultiplier: 1.4 },
  construction:  { label: 'Construction / Real Estate',     weeksPerYear: 1.25, lowMultiplier: 0.5, highMultiplier: 1.2 },
  other:         { label: 'Other',                          weeksPerYear: 1.5,  lowMultiplier: 0.5, highMultiplier: 1.3 },
};

/**
 * Job level adjustments.
 * Executives typically receive 1 month per year, capped at 12–24 months.
 * These multipliers are applied on top of the industry base rate.
 */
const LEVEL_CONFIG = {
  entry:     { label: 'Entry-Level',  weeksPerYear: 1.0, cap: 26,  description: '1 week/year (industry minimum)' },
  mid:       { label: 'Mid-Level',    weeksPerYear: 1.5, cap: 39,  description: '1.5 weeks/year (industry standard)' },
  senior:    { label: 'Senior',       weeksPerYear: 2.0, cap: 52,  description: '2 weeks/year (above average)' },
  executive: { label: 'Executive',    weeksPerYear: 4.33, cap: 104, description: '~1 month/year (up to 12–24 months)' },
};

/**
 * COBRA 2025 national average monthly premiums.
 * Source: Kaiser Family Foundation 2025 Employer Health Benefits Survey estimates.
 * Individual: ~$609/month | Family: ~$1,734/month
 */
const COBRA_RATES = {
  individual: { label: 'Individual Coverage', monthly: 609  },
  family:     { label: 'Family Coverage',     monthly: 1734 },
  none:       { label: 'No Coverage',         monthly: 0    },
};

/**
 * States with notable severance or mini-WARN Act laws (informational).
 */
const STATE_NOTES = {
  'California':    'California has a mini-WARN Act (Cal-WARN) requiring 60 days notice for layoffs of 50+ employees, regardless of company size. CA also has strong wrongful termination protections.',
  'New York':      'New York has its own WARN Act requiring 90 days notice (vs. 60 federal) for layoffs of 25+ employees. NY employees may have additional protections.',
  'New Jersey':    'New Jersey\'s mini-WARN Act (NJ WARN) requires 90 days notice for companies with 100+ employees laying off 50+ workers, plus mandatory severance of 1 week/year.',
  'Illinois':      'Illinois has a mini-WARN Act. The Chicago area may have additional local protections.',
  'Massachusetts': 'Massachusetts has strong employee protections. Consult an attorney about your rights under MA law.',
  'Oregon':        'Oregon has a mini-WARN Act requiring 60 days notice for layoffs of 50+ employees.',
  'Washington':    'Washington State has a mini-WARN Act. Seattle has additional local worker protections.',
};

/* ============================================================
   NEGOTIATION TIPS
   ============================================================ */

const NEGOTIATION_TIPS = [
  {
    icon: '⏸️',
    title: 'Do NOT sign immediately.',
    detail: 'You are entitled to time to review. Employees 40+ have at least 21 days under federal law (ADEA/OWBPA). Take every day available.'
  },
  {
    icon: '⚖️',
    title: 'Consult an employment attorney.',
    detail: 'Many offer free consultations. An attorney can identify leverage points and prevent you from unknowingly waiving valuable legal claims.'
  },
  {
    icon: '📈',
    title: 'Counter with a higher number.',
    detail: 'The first offer is rarely the best. Ask for more weeks of pay — the worst they can say is no. Frame it around your tenure and contributions.'
  },
  {
    icon: '🏥',
    title: 'Negotiate extended health benefits.',
    detail: 'Ask your employer to continue paying health premiums for 1–3 months instead of cutting off immediately. COBRA is expensive — every month counts.'
  },
  {
    icon: '📅',
    title: 'Ask about equity and vesting.',
    detail: 'If you have unvested stock options or RSUs, ask for accelerated vesting as part of your package. This can be worth thousands of dollars.'
  },
  {
    icon: '🔇',
    title: 'Negotiate the non-compete clause.',
    detail: 'Try to narrow or eliminate any non-compete agreement. Overly broad non-competes can limit your next job search significantly.'
  },
  {
    icon: '📝',
    title: 'Get a reference letter and title confirmation.',
    detail: 'Request written confirmation of your title, tenure, and a positive reference. Negotiate the official "reason for departure" stated to future employers.'
  },
  {
    icon: '💼',
    title: 'Ask for outplacement services.',
    detail: 'Many companies offer career transition services (resume help, interview coaching). Request this be included if not already offered.'
  },
  {
    icon: '💰',
    title: 'Include unused PTO and bonuses.',
    detail: 'Confirm in writing that all accrued vacation/PTO will be paid out. Ask about pro-rated annual bonus or commissions for the year.'
  },
  {
    icon: '🔒',
    title: 'Understand what you are waiving.',
    detail: 'Severance agreements typically require you to waive the right to sue. Understand exactly which claims you are releasing before you sign.'
  },
];

/* ============================================================
   UTILITY FUNCTIONS
   ============================================================ */

/**
 * Format a number as USD currency.
 * @param {number} amount
 * @returns {string}
 */
function formatCurrency(amount) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Round to one decimal place for display.
 * @param {number} num
 * @returns {number}
 */
function round1(num) {
  return Math.round(num * 10) / 10;
}

/**
 * Capitalize first letter of a string.
 * @param {string} str
 * @returns {string}
 */
function capitalize(str) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/* ============================================================
   CORE CALCULATION ENGINE
   ============================================================ */

/**
 * Calculate severance estimate.
 *
 * Formula logic:
 *  1. Start with level-based weeks-per-year (more authoritative).
 *  2. Blend with industry rate (average of level and industry).
 *  3. Multiply by years of service.
 *  4. Apply level cap.
 *  5. Derive low/high via industry multipliers.
 *
 * @param {Object} params
 * @returns {Object} result
 */
function calculateSeverance(params) {
  const { salary, years, industry, level, companySize, cobraType, cobraMonths } = params;

  const industryData = INDUSTRY_RATES[industry] || INDUSTRY_RATES.other;
  const levelData    = LEVEL_CONFIG[level]       || LEVEL_CONFIG.mid;

  // Weekly salary
  const weeklyPay  = salary / 52;
  const monthlyPay = salary / 12;

  // Blended weeks per year (average of industry and level rates)
  // Executive overrides the blend — level takes precedence for executives.
  let typicalWeeksPerYear;
  if (level === 'executive') {
    typicalWeeksPerYear = levelData.weeksPerYear; // ~4.33 weeks/yr (1 month/yr)
  } else {
    // Weighted blend: 60% level, 40% industry
    typicalWeeksPerYear = (levelData.weeksPerYear * 0.6) + (industryData.weeksPerYear * 0.4);
  }

  // Raw typical weeks
  let typicalWeeks = typicalWeeksPerYear * years;

  // Apply cap
  typicalWeeks = Math.min(typicalWeeks, levelData.cap);

  // Low and high based on industry low/high multipliers
  let lowWeeks  = Math.max(1, typicalWeeks * industryData.lowMultiplier);
  let highWeeks = Math.min(typicalWeeks * industryData.highMultiplier, levelData.cap * 1.25);

  // At minimum 1 week for any employment
  lowWeeks     = Math.max(1, lowWeeks);
  typicalWeeks = Math.max(1, typicalWeeks);
  highWeeks    = Math.max(typicalWeeks, highWeeks);

  // Dollar amounts
  const lowAmount     = lowWeeks     * weeklyPay;
  const typicalAmount = typicalWeeks * weeklyPay;
  const highAmount    = highWeeks    * weeklyPay;

  // WARN Act determination
  let warnStatus = 'unknown';
  let warnMessage = '';
  if (companySize === 'under50') {
    warnStatus  = 'no';
    warnMessage = 'The federal WARN Act does <strong>not apply</strong> to your employer. Companies with fewer than 100 employees are exempt from WARN Act requirements. You may still be entitled to severance per your employment contract or company policy.';
  } else if (companySize === '50to99') {
    warnStatus  = 'no';
    warnMessage = 'The federal WARN Act does <strong>not apply</strong> to your employer. The WARN Act only applies to companies with 100 or more employees. However, if you are in California, New York, or New Jersey, their state mini-WARN laws may have lower thresholds — check with an attorney.';
  } else if (companySize === '100plus') {
    warnStatus  = 'yes';
    warnMessage = 'The federal WARN Act <strong>may apply</strong> to your layoff. If your employer has 100+ employees and is laying off 50+ workers (or 33%+ of the workforce), they are required to give <strong>60 calendar days advance written notice</strong> — or pay you 60 days of wages and benefits in lieu of notice. This is <em>in addition to</em> any severance package. If you were not given 60 days notice, consult an employment attorney about WARN Act claims.';
  } else {
    warnStatus  = 'unknown';
    warnMessage = 'Select your company size above to check whether the federal WARN Act\'s 60-day notice requirement applies to your situation. The WARN Act applies to companies with 100+ employees conducting mass layoffs of 50+ workers.';
  }

  // COBRA calculation
  const cobraData      = COBRA_RATES[cobraType] || COBRA_RATES.none;
  const cobraMonthsCnt = Math.max(1, Math.min(18, cobraMonths || 3));
  const cobraTotal     = cobraData.monthly * cobraMonthsCnt;

  // Formula description
  const formulaDesc = level === 'executive'
    ? `~1 month/year × ${years} yrs (Executive)`
    : `${round1(typicalWeeksPerYear)} wks/yr × ${years} yrs (blended)`;

  return {
    weeklyPay,
    monthlyPay,
    typicalWeeks:     round1(typicalWeeks),
    lowWeeks:         round1(lowWeeks),
    highWeeks:        round1(highWeeks),
    lowAmount,
    typicalAmount,
    highAmount,
    industryData,
    levelData,
    typicalWeeksPerYear: round1(typicalWeeksPerYear),
    formulaDesc,
    warnStatus,
    warnMessage,
    cobraData,
    cobraMonths:  cobraMonthsCnt,
    cobraTotal,
    cobraMonthly: cobraData.monthly,
  };
}

/* ============================================================
   FORM HANDLING & VALIDATION
   ============================================================ */

const form       = document.getElementById('calculatorForm');
const resultsEl  = document.getElementById('resultsSection');

/**
 * Validate a single field. Returns error message or empty string.
 * @param {HTMLElement} el
 * @returns {string}
 */
function validateField(el) {
  el.classList.remove('error');
  const val = el.value.trim();

  // Remove any previous error message
  const prev = el.parentElement.querySelector('.error-msg');
  if (prev) prev.remove();

  if (el.required && !val) {
    return 'This field is required.';
  }
  if (el.type === 'number') {
    const num = parseFloat(val);
    if (isNaN(num)) return 'Please enter a valid number.';
    if (el.min && num < parseFloat(el.min)) return `Minimum value is ${el.min}.`;
    if (el.max && num > parseFloat(el.max)) return `Maximum value is ${el.max}.`;
  }
  return '';
}

/**
 * Show validation error on a field.
 * @param {HTMLElement} el
 * @param {string} msg
 */
function showFieldError(el, msg) {
  el.classList.add('error');
  const errEl = document.createElement('span');
  errEl.className = 'error-msg';
  errEl.textContent = msg;
  // Insert after the input or select
  const parent = el.closest('.input-prefix-wrap') || el;
  parent.insertAdjacentElement('afterend', errEl);
}

/**
 * Validate the entire form. Returns true if valid.
 * @returns {boolean}
 */
function validateForm() {
  const required = ['state', 'salary', 'years', 'industry', 'level'];
  let valid = true;

  required.forEach(id => {
    const el = document.getElementById(id);
    const err = validateField(el);
    if (err) {
      showFieldError(el, err);
      valid = false;
    }
  });

  return valid;
}

/* ============================================================
   RENDER RESULTS
   ============================================================ */

/**
 * Render the WARN Act status box.
 * @param {Object} result
 */
function renderWarnBox(result) {
  const box  = document.getElementById('warnBox');
  const icon = document.getElementById('warnIcon');
  const text = document.getElementById('warnText');

  box.classList.remove('warn-yes', 'warn-no', 'warn-unknown');

  if (result.warnStatus === 'yes') {
    box.classList.add('warn-yes');
    icon.textContent = '⚠️';
  } else if (result.warnStatus === 'no') {
    box.classList.add('warn-no');
    icon.textContent = '✅';
  } else {
    box.classList.add('warn-unknown');
    icon.textContent = '❓';
  }

  text.innerHTML = result.warnMessage;
}

/**
 * Render COBRA section.
 * @param {Object} result
 * @param {string} cobraType
 */
function renderCobra(result, cobraType) {
  const grid = document.getElementById('cobraGrid');
  grid.innerHTML = '';

  if (cobraType === 'none') {
    grid.innerHTML = '<p style="color:var(--text-muted);font-size:0.875rem;">You indicated no employer health insurance — COBRA does not apply.</p>';
    return;
  }

  const stats = [
    { label: 'Coverage Type',          value: result.cobraData.label },
    { label: 'Monthly Premium (2025)', value: formatCurrency(result.cobraMonthly) },
    { label: `${result.cobraMonths}-Month Total`, value: formatCurrency(result.cobraTotal) },
    { label: 'Max COBRA Duration',     value: '18 months' },
  ];

  stats.forEach(s => {
    const div = document.createElement('div');
    div.className = 'cobra-stat';
    div.innerHTML = `<span class="cobra-stat-label">${s.label}</span><span class="cobra-stat-value">${s.value}</span>`;
    grid.appendChild(div);
  });
}

/**
 * Render negotiation tips.
 */
function renderTips() {
  const list = document.getElementById('tipsList');
  list.innerHTML = '';
  NEGOTIATION_TIPS.forEach(tip => {
    const li = document.createElement('li');
    li.innerHTML = `<span class="tip-icon">${tip.icon}</span><span><strong>${tip.title}</strong> ${tip.detail}</span>`;
    list.appendChild(li);
  });
}

/**
 * Render all results from a calculation.
 * @param {Object} result
 * @param {Object} params
 */
function renderResults(result, params) {
  // Meta line
  document.getElementById('resultsMeta').textContent =
    `${params.state} · ${result.levelData.label} · ${result.industryData.label} · ${params.years} year${params.years !== 1 ? 's' : ''} of service`;

  // Range boxes
  document.getElementById('rangeLow').textContent      = formatCurrency(result.lowAmount);
  document.getElementById('rangeTypical').textContent  = formatCurrency(result.typicalAmount);
  document.getElementById('rangeHigh').textContent     = formatCurrency(result.highAmount);
  document.getElementById('rangeLowWeeks').textContent     = `~${result.lowWeeks} weeks`;
  document.getElementById('rangeTypicalWeeks').textContent = `~${result.typicalWeeks} weeks`;
  document.getElementById('rangeHighWeeks').textContent    = `~${result.highWeeks} weeks`;

  // Breakdown
  document.getElementById('weeklyPay').textContent        = formatCurrency(result.weeklyPay);
  document.getElementById('monthlyPay').textContent       = formatCurrency(result.monthlyPay);
  document.getElementById('typicalWeeks').textContent     = `${result.typicalWeeks} weeks`;
  document.getElementById('industryRate').textContent     = `${result.industryData.weeksPerYear} wks/yr`;
  document.getElementById('levelMultiplier').textContent  = result.levelData.description;
  document.getElementById('formulaUsed').textContent      = result.formulaDesc;

  // WARN Act
  renderWarnBox(result);

  // State note (append to WARN box if available)
  const stateNote = STATE_NOTES[params.state];
  if (stateNote) {
    const warnText = document.getElementById('warnText');
    warnText.innerHTML += `<br/><br/><strong>State Note (${params.state}):</strong> ${stateNote}`;
  }

  // COBRA
  renderCobra(result, params.cobraType);

  // Tips
  renderTips();

  // Show results
  resultsEl.classList.remove('hidden');

  // Smooth scroll to results
  setTimeout(() => {
    resultsEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, 80);
}

/* ============================================================
   EVENT LISTENERS
   ============================================================ */

// Form submit
form.addEventListener('submit', function (e) {
  e.preventDefault();

  // Clear all previous errors
  document.querySelectorAll('.error-msg').forEach(el => el.remove());
  document.querySelectorAll('.error').forEach(el => el.classList.remove('error'));

  if (!validateForm()) return;

  const salary      = parseFloat(document.getElementById('salary').value);
  const years       = parseFloat(document.getElementById('years').value);
  const state       = document.getElementById('state').value;
  const industry    = document.getElementById('industry').value;
  const level       = document.getElementById('level').value;
  const companySize = document.getElementById('companySize').value;
  const cobraType   = document.getElementById('cobraType').value;
  const cobraMonths = parseInt(document.getElementById('cobraMonths').value, 10) || 3;

  const params = { salary, years, state, industry, level, companySize, cobraType, cobraMonths };
  const result = calculateSeverance(params);

  renderResults(result, params);
});

// Live state hint
document.getElementById('state').addEventListener('change', function () {
  const hint = document.getElementById('state-hint');
  const note = STATE_NOTES[this.value];
  if (note) {
    hint.textContent = '⚠ Your state has additional severance/WARN Act laws — see results for details.';
    hint.style.color = '#d29922';
  } else {
    hint.textContent = '';
  }
});

// Clear error on input
['state', 'salary', 'years', 'industry', 'level'].forEach(id => {
  const el = document.getElementById(id);
  el.addEventListener('input', () => {
    el.classList.remove('error');
    const err = el.parentElement.querySelector('.error-msg');
    if (err) err.remove();
  });
  el.addEventListener('change', () => {
    el.classList.remove('error');
    const err = el.parentElement.querySelector('.error-msg');
    if (err) err.remove();
  });
});

/* ============================================================
   COPY TO CLIPBOARD (Crypto addresses)
   ============================================================ */

/**
 * Copy the text content of an element to clipboard.
 * @param {string} elementId
 * @param {HTMLElement} btn
 */
function copyAddress(elementId, btn) {
  const el = document.getElementById(elementId);
  const text = el.textContent.trim();

  navigator.clipboard.writeText(text).then(() => {
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 2000);
  }).catch(() => {
    // Fallback for older browsers
    const range = document.createRange();
    range.selectNode(el);
    window.getSelection().removeAllRanges();
    window.getSelection().addRange(range);
    document.execCommand('copy');
    window.getSelection().removeAllRanges();
    btn.textContent = 'Copied!';
    btn.classList.add('copied');
    setTimeout(() => {
      btn.textContent = 'Copy';
      btn.classList.remove('copied');
    }, 2000);
  });
}

// Expose copyAddress globally for inline onclick handlers
window.copyAddress = copyAddress;
