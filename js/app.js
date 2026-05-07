// =====================================================
// Wealth Sim — Play Page Logic
// Handles: slot selection, client selection, gameplay
// =====================================================

const App = {
  view: 'slots',     // 'slots' | 'pickClient' | 'game'
  currentSlot: null,
  pendingSlotName: null,
  clientChoices: [],
  chart: null,

  init() {
    this.render();
  },

  // ============ View routing ============
  render() {
    const root = document.getElementById('app');
    root.innerHTML = '';

    if (this.view === 'slots') {
      this.renderSlotsView(root);
    } else if (this.view === 'pickClient') {
      this.renderClientPickView(root);
    } else if (this.view === 'game') {
      this.renderGameView(root);
    }
  },

  // ============ View: Save slots ============
  renderSlotsView(root) {
    const slots = Storage.getAllSlots();
    const slotIds = Object.keys(slots).sort((a, b) =>
      slots[b].lastPlayed - slots[a].lastPlayed
    );

    const container = document.createElement('div');
    container.className = 'container slots-container';
    container.innerHTML = `
      <div class="slots-header">
        <div>
          <h1>Your careers</h1>
          <p class="text-muted">Each save is an independent client engagement. Up to ${MAX_SLOTS} at a time.</p>
        </div>
      </div>
      <div class="slots-grid" id="slots-grid"></div>
    `;
    root.appendChild(container);

    const grid = container.querySelector('#slots-grid');

    // Render existing slots
    slotIds.forEach(id => {
      const slot = slots[id];
      const card = document.createElement('div');
      card.className = 'slot-card';
      const totalReturn = ((slot.portfolioValue / slot.initialValue) - 1) * 100;
      const returnColor = totalReturn >= 0 ? 'var(--success)' : 'var(--danger)';

      card.innerHTML = `
        <div class="slot-name">${escapeHtml(slot.name)}</div>
        <div class="slot-client">Managing ${escapeHtml(slot.client.name)}${slot.finished ? ' · Complete' : ''}</div>
        <div class="slot-stats">
          <div class="slot-stat">
            <div class="slot-stat-label">Month</div>
            <div class="slot-stat-value">${slot.currentMonth} / ${GAME_CONFIG.totalMonths}</div>
          </div>
          <div class="slot-stat">
            <div class="slot-stat-label">Return</div>
            <div class="slot-stat-value" style="color: ${returnColor}">${fmtPct(totalReturn)}</div>
          </div>
          <div class="slot-stat">
            <div class="slot-stat-label">Portfolio</div>
            <div class="slot-stat-value">${fmtMoney(slot.portfolioValue)}</div>
          </div>
          <div class="slot-stat">
            <div class="slot-stat-label">Satisfaction</div>
            <div class="slot-stat-value">${Math.round(slot.satisfaction)}/100</div>
          </div>
        </div>
        <div class="slot-actions">
          <button class="btn btn-primary" data-continue="${id}">Continue</button>
          <button class="btn btn-danger" data-delete="${id}">Delete</button>
        </div>
        <div class="slot-meta">Last played ${fmtDate(slot.lastPlayed)}</div>
      `;
      grid.appendChild(card);
    });

    // Render empty slot cards
    const emptyCount = MAX_SLOTS - slotIds.length;
    for (let i = 0; i < emptyCount; i++) {
      const empty = document.createElement('div');
      empty.className = 'slot-card empty';
      empty.innerHTML = `
        <div class="empty-icon">+</div>
        <p>New career</p>
      `;
      empty.addEventListener('click', () => this.startNewCareerFlow());
      grid.appendChild(empty);
    }

    // Wire up continue/delete buttons
    grid.addEventListener('click', e => {
      const continueId = e.target.getAttribute('data-continue');
      const deleteId = e.target.getAttribute('data-delete');
      if (continueId) {
        this.continueSlot(continueId);
      } else if (deleteId) {
        this.confirmDeleteSlot(deleteId);
      }
    });
  },

  startNewCareerFlow() {
    if (!Storage.hasRoomForNewSlot()) {
      alert('You\'ve reached the maximum number of save slots. Delete one first.');
      return;
    }
    const name = prompt('Name this career (e.g., "First Try", "Aggressive Strategy"):', 'Career ' + (Storage.countSlots() + 1));
    if (!name) return;
    this.pendingSlotName = name.trim() || 'New Career';
    // Pick 3 random distinct clients
    this.clientChoices = this.pickRandomClients(GAME_CONFIG.newClientChoices);
    this.view = 'pickClient';
    this.render();
  },

  pickRandomClients(n) {
    const shuffled = CLIENT_TEMPLATES.slice().sort(() => Math.random() - 0.5);
    return shuffled.slice(0, n);
  },

  continueSlot(slotId) {
    const slot = Storage.getSlot(slotId);
    if (!slot) return;
    this.currentSlot = slot;
    this.view = 'game';
    this.render();
  },

  confirmDeleteSlot(slotId) {
    const slot = Storage.getSlot(slotId);
    if (!slot) return;
    if (confirm(`Delete "${slot.name}"? This can\u2019t be undone.`)) {
      Storage.deleteSlot(slotId);
      this.render();
    }
  },

  // ============ View: Client selection ============
  renderClientPickView(root) {
    const container = document.createElement('div');
    container.className = 'container client-pick-container';
    container.innerHTML = `
      <div class="client-pick-header">
        <h1>Choose your first client</h1>
        <p class="text-muted">Each comes with different goals, time horizons, and risk preferences. Read carefully — your job is to match the portfolio to the person.</p>
      </div>
      <div class="client-pick-grid" id="client-pick-grid"></div>
      <div class="text-center mt-4">
        <button class="btn btn-ghost" id="back-to-slots">← Back to careers</button>
      </div>
    `;
    root.appendChild(container);

    const grid = container.querySelector('#client-pick-grid');
    this.clientChoices.forEach((client, i) => {
      const card = document.createElement('div');
      card.className = 'client-pick-card';
      card.innerHTML = `
        <div class="client-header">
          <div class="client-avatar">${getInitials(client.name)}</div>
          <div>
            <div class="client-name">${escapeHtml(client.name)}</div>
            <div class="client-meta">${client.age ? client.age + ' · ' : ''}${escapeHtml(client.career)}</div>
          </div>
        </div>
        <div class="client-blurb">${escapeHtml(client.blurb)}</div>
        <div class="client-facts">
          <div>
            <div class="client-fact-label">Net worth</div>
            <div class="client-fact-value">${fmtMoney(client.netWorth)}</div>
          </div>
          <div>
            <div class="client-fact-label">Time horizon</div>
            <div class="client-fact-value">${client.timeHorizon}</div>
          </div>
          <div>
            <div class="client-fact-label">Risk tolerance</div>
            <div class="client-fact-value">${client.riskTolerance}</div>
          </div>
        </div>
        <button class="btn btn-primary btn-block mt-2" data-pick="${i}">Take this client</button>
      `;
      grid.appendChild(card);
    });

    grid.addEventListener('click', e => {
      const pick = e.target.getAttribute('data-pick');
      if (pick !== null) {
        const client = this.clientChoices[parseInt(pick, 10)];
        const slot = Storage.createSlot(this.pendingSlotName, client);
        this.currentSlot = slot;
        this.view = 'game';
        this.render();
      }
    });

    container.querySelector('#back-to-slots').addEventListener('click', () => {
      this.view = 'slots';
      this.render();
    });
  },

  // ============ View: Game ============
  renderGameView(root) {
    const slot = this.currentSlot;
    const c = slot.client;

    const container = document.createElement('div');
    container.className = 'container game-container';
    container.innerHTML = `
      <div class="game-header">
        <div class="game-header-left">
          <button class="btn btn-ghost" id="exit-game">← Careers</button>
          <strong>${escapeHtml(slot.name)}</strong>
          <div class="month-display">
            Month <strong>${slot.currentMonth}</strong> <span class="small">/ ${GAME_CONFIG.totalMonths}</span>
          </div>
          <div class="progress-bar"><div class="progress-bar-fill" style="width: ${(slot.currentMonth/GAME_CONFIG.totalMonths)*100}%"></div></div>
        </div>
        <div>
          <button class="btn btn-ghost" id="save-exit">Save & exit</button>
        </div>
      </div>

      <div class="game-stats">
        <div class="game-stat">
          <div class="game-stat-label">Portfolio</div>
          <div class="game-stat-value" id="stat-portfolio">${fmtMoney(slot.portfolioValue)}</div>
        </div>
        <div class="game-stat">
          <div class="game-stat-label">Total return</div>
          <div class="game-stat-value" id="stat-return"></div>
        </div>
        <div class="game-stat">
          <div class="game-stat-label">Client satisfaction</div>
          <div class="game-stat-value" id="stat-sat">${Math.round(slot.satisfaction)} / 100</div>
        </div>
        <div class="game-stat">
          <div class="game-stat-label">Months remaining</div>
          <div class="game-stat-value">${GAME_CONFIG.totalMonths - slot.currentMonth + 1}</div>
        </div>
      </div>

      <div class="game-grid">
        <div class="client-card">
          <div class="client-header">
            <div class="client-avatar">${getInitials(c.name)}</div>
            <div>
              <div class="client-name">${escapeHtml(c.name)}${c.age ? ', ' + c.age : ''}</div>
              <div class="client-meta">${escapeHtml(c.career)} · ${fmtMoney(c.netWorth)} initial</div>
            </div>
          </div>
          <div class="client-blurb">${escapeHtml(c.blurb)}</div>
          <div class="client-facts">
            <div>
              <div class="client-fact-label">Time horizon</div>
              <div class="client-fact-value"><span class="tt" tabindex="0" data-tip="${escapeHtml(timeHorizonExplanation(c))}">${c.timeHorizon}</span></div>
            </div>
            <div>
              <div class="client-fact-label">Risk tolerance</div>
              <div class="client-fact-value"><span class="tt tt-right" tabindex="0" data-tip="${escapeHtml(riskExplanation(c))}">${c.riskTolerance}</span></div>
            </div>
            ${c.age ? `
            <div>
              <div class="client-fact-label">Age</div>
              <div class="client-fact-value"><span class="tt" tabindex="0" data-tip="${escapeHtml(ageExplanation(c))}">${c.age}</span></div>
            </div>
            ` : ''}
            <div>
              <div class="client-fact-label">Initial net worth</div>
              <div class="client-fact-value"><span class="tt tt-right" tabindex="0" data-tip="${escapeHtml(netWorthExplanation(c))}">${fmtMoney(c.netWorth)}</span></div>
            </div>
          </div>
          <div class="client-goals">
            <h4>Goals</h4>
            <ul>${c.goals.map(g => `<li>${escapeHtml(g)}</li>`).join('')}</ul>
          </div>
          ${c.coachNotes && c.coachNotes.length ? `
          <div class="coach-notes">
            <h4>Coach\u2019s notes</h4>
            <ul>${c.coachNotes.map(n => `<li>${escapeHtml(n)}</li>`).join('')}</ul>
          </div>
          ` : ''}
        </div>

        <div>
          <div class="allocation-card" id="allocation-card">
            <div class="allocation-header">
              <h3>Portfolio allocation</h3>
              <div class="allocation-total" id="alloc-total">Total: 100%</div>
            </div>
            <div id="alloc-sliders"></div>
            ${c.liquidityHint ? `
            <div class="liquidity-hint">${escapeHtml(c.liquidityHint.label)}</div>
            ` : ''}
            <div class="alloc-legend">
              <span class="alloc-legend-mark"></span>
              <span><span class="alloc-legend-label">Vertical line</span> = where your client's ideal allocation sits, based on their goals.</span>
            </div>
            <div class="preset-row">
              <button class="preset-btn" data-preset="conservative">Conservative</button>
              <button class="preset-btn" data-preset="balanced">Balanced</button>
              <button class="preset-btn" data-preset="growth">Growth</button>
            </div>
          </div>

          <div class="advance-section">
            <button class="btn btn-primary btn-block" id="advance-btn">Advance one month →</button>
          </div>
        </div>
      </div>

      <div id="news-area"></div>
      <div id="recap-area"></div>

      <div class="chart-card">
        <h4 class="text-muted" style="font-size:12px;text-transform:uppercase;letter-spacing:0.05em;font-weight:500;margin-bottom:12px;">Portfolio over time</h4>
        <div class="chart-container"><canvas id="portfolio-chart"></canvas></div>
      </div>

      <div class="log-card">
        <h4>Activity log</h4>
        <div class="log-list" id="log-list"></div>
      </div>
    `;
    root.appendChild(container);

    // Render dynamic pieces
    this.renderAllocationSliders();
    this.renderHud();
    this.renderLog();
    this.renderLastEvent();
    this.renderRecap();
    this.renderChart();

    // Wire events
    container.querySelector('#exit-game').addEventListener('click', () => {
      this.view = 'slots';
      this.currentSlot = null;
      if (this.chart) { this.chart.destroy(); this.chart = null; }
      this.render();
    });
    container.querySelector('#save-exit').addEventListener('click', () => {
      Storage.saveSlot(this.currentSlot);
      this.view = 'slots';
      this.currentSlot = null;
      if (this.chart) { this.chart.destroy(); this.chart = null; }
      this.render();
    });
    container.querySelector('#advance-btn').addEventListener('click', () => this.advanceMonth());
    container.querySelectorAll('[data-preset]').forEach(btn => {
      btn.addEventListener('click', e => {
        const presetId = e.target.getAttribute('data-preset');
        this.applyPreset(presetId);
      });
    });

    if (slot.finished) {
      this.showGameOver();
    }
  },

  renderAllocationSliders() {
    const wrap = document.getElementById('alloc-sliders');
    if (!wrap) return;
    wrap.innerHTML = '';
    const ideal = this.currentSlot.client.idealAllocation || {};
    ASSETS.forEach(asset => {
      const row = document.createElement('div');
      const value = this.currentSlot.allocation[asset.id] || 0;
      const idealVal = ideal[asset.id] || 0;
      const aligned = Math.abs(value - idealVal) <= 5;
      row.className = 'alloc-row' + (aligned ? ' aligned' : ' misaligned');
      // Ideal marker is positioned at idealVal % across the slider
      // Slider takes the second column. Approximate position via left% on the marker overlay.
      row.innerHTML = `
        <div class="alloc-label">
          <span class="alloc-dot" style="background:${asset.color}"></span>
          <span class="tt" tabindex="0" data-tip="${escapeHtml(asset.description)}">${asset.name}</span>
        </div>
        <div style="position: relative;">
          <input type="range" min="0" max="100" step="1" value="${value}" data-id="${asset.id}" />
          <div class="alloc-ideal-marker" style="left: calc(${idealVal}% - 1px);" title="Ideal: ${idealVal}%"></div>
        </div>
        <div class="alloc-value" id="val-${asset.id}">${value}%</div>
      `;
      wrap.appendChild(row);
    });

    wrap.querySelectorAll('input[type=range]').forEach(inp => {
      inp.addEventListener('input', e => {
        const id = e.target.getAttribute('data-id');
        let v = parseInt(e.target.value, 10);
        // Lock at 100% total — clamp to remaining budget
        const others = Object.keys(this.currentSlot.allocation)
          .filter(k => k !== id)
          .reduce((sum, k) => sum + (this.currentSlot.allocation[k] || 0), 0);
        const maxAllowed = 100 - others;
        if (v > maxAllowed) {
          v = maxAllowed;
          e.target.value = v;
        }
        this.currentSlot.allocation[id] = v;
        document.getElementById('val-' + id).textContent = v + '%';
        this.updateAllocTotal();
        this.updateRowAlignment(id);
      });
    });
    this.updateAllocTotal();
  },

  updateRowAlignment(assetId) {
    const ideal = this.currentSlot.client.idealAllocation || {};
    const inputs = document.querySelectorAll('input[type=range]');
    inputs.forEach(inp => {
      if (inp.getAttribute('data-id') !== assetId) return;
      const row = inp.closest('.alloc-row');
      if (!row) return;
      const v = parseInt(inp.value, 10);
      const idealV = ideal[assetId] || 0;
      const aligned = Math.abs(v - idealV) <= 5;
      row.classList.toggle('aligned', aligned);
      row.classList.toggle('misaligned', !aligned);
    });
  },

  updateAllocTotal() {
    const total = Object.values(this.currentSlot.allocation).reduce((a, b) => a + b, 0);
    const el = document.getElementById('alloc-total');
    const advBtn = document.getElementById('advance-btn');
    if (!el) return;
    el.textContent = `Total: ${total}%`;
    el.className = 'allocation-total ' + (total === 100 ? 'valid' : 'invalid');
    if (advBtn) {
      advBtn.disabled = (total !== 100) || this.currentSlot.finished;
    }
  },

  applyPreset(presetId) {
    const preset = PRESETS[presetId];
    if (!preset) return;
    Object.keys(this.currentSlot.allocation).forEach(k => {
      this.currentSlot.allocation[k] = preset[k] || 0;
    });
    this.renderAllocationSliders();
  },

  renderHud() {
    const slot = this.currentSlot;
    const portfolioEl = document.getElementById('stat-portfolio');
    const returnEl = document.getElementById('stat-return');
    const satEl = document.getElementById('stat-sat');
    if (portfolioEl) portfolioEl.textContent = fmtMoney(slot.portfolioValue);
    if (returnEl) {
      const ret = ((slot.portfolioValue / slot.initialValue) - 1) * 100;
      returnEl.textContent = fmtPct(ret);
      returnEl.className = 'game-stat-value ' + (ret >= 0 ? 'positive' : 'negative');
    }
    if (satEl) satEl.textContent = Math.round(slot.satisfaction) + ' / 100';
  },

  renderLastEvent() {
    const area = document.getElementById('news-area');
    if (!area) return;
    const event = this.currentSlot.lastEvent;
    if (!event) {
      area.innerHTML = '';
      return;
    }
    // Build per-asset impact list to show inside the news card
    const impactRows = (event.perAssetReturn ? ASSETS.map(asset => {
      const r = event.perAssetReturn[asset.id];
      if (r === undefined) return '';
      const klass = r > 0.002 ? 'up' : r < -0.002 ? 'down' : 'flat';
      const arrow = klass === 'up' ? '▲' : klass === 'down' ? '▼' : '◆';
      const color = klass === 'up' ? 'var(--success)' : klass === 'down' ? 'var(--danger)' : 'var(--text-muted)';
      return `
        <div style="display: flex; justify-content: space-between; align-items: center; padding: 6px 0; font-size: 12px;">
          <span style="display: flex; align-items: center; gap: 6px;">
            <span style="width: 6px; height: 6px; border-radius: 50%; background: ${asset.color}; display: inline-block;"></span>
            ${asset.name}
          </span>
          <span style="color: ${color}; font-variant-numeric: tabular-nums; font-weight: 500;">
            ${arrow} ${(r >= 0 ? '+' : '')}${(r * 100).toFixed(2)}%
          </span>
        </div>
      `;
    }).join('') : '');

    area.innerHTML = `
      <div class="news-card ${event.sentiment}">
        <div class="news-month">Month ${event.month}</div>
        <div class="news-headline">${escapeHtml(event.headline)}</div>
        <div class="news-body">${escapeHtml(event.body)}</div>
        <div class="news-impact">
          <span class="news-impact-label">Your portfolio this month</span>
          <span class="news-impact-value" style="color: ${event.return >= 0 ? 'var(--success)' : 'var(--danger)'}">${fmtPct(event.return * 100)}</span>
        </div>
        ${impactRows ? `
        <details style="margin-bottom: 12px;">
          <summary style="cursor: pointer; font-size: 12px; color: var(--text-muted); padding: 4px 0;">How each asset class moved →</summary>
          <div style="background: var(--surface-2); border-radius: var(--radius-sm); padding: 4px 12px; margin-top: 6px;">
            ${impactRows }
          </div>
        </details>
        ` : ''}
        <div class="news-lesson">${escapeHtml(event.lesson)}</div>
      </div>
    `;
  },

  renderRecap() {
    const area = document.getElementById('recap-area');
    if (!area) return;
    const slot = this.currentSlot;
    if (!slot.lastEvent || slot.finished) { area.innerHTML = ''; return; }

    // Compute alignment
    const ideal = slot.client.idealAllocation || {};
    let dist = 0, biggestKey = null, biggestDiff = 0;
    Object.keys(ideal).forEach(k => {
      const d = (slot.allocation[k] || 0) - (ideal[k] || 0);
      dist += Math.abs(d);
      if (Math.abs(d) > Math.abs(biggestDiff)) { biggestDiff = d; biggestKey = k; }
    });
    const alignmentScore = Math.max(0, 100 - dist);
    const r = slot.lastEvent.return;
    const grades = (
      alignmentScore >= 85 ? { txt: 'Excellent alignment', cls: 'good' } :
      alignmentScore >= 70 ? { txt: 'Good alignment', cls: 'good' } :
      alignmentScore >= 55 ? { txt: 'Drifting from target', cls: 'warn' } :
      { txt: 'Significantly off', cls: 'bad' }
    );
    const biggestName = biggestKey ? ((ASSETS.find(x => x.id === biggestKey) || {}).name || biggestKey) : '';
    const direction = biggestDiff > 0 ? 'over' : 'under';

    area.innerHTML = `
      <div class="recap-card">
        <h4>Month ${slot.lastEvent.month} recap</h4>
        <div class="recap-row">
          <span class="recap-label">Portfolio return this month</span>
          <span class="recap-value ${r >= 0 ? 'good' : 'bad'}">${fmtPct(r * 100)}</span>
        </div>
        <div class="recap-row">
          <span class="recap-label">Alignment with client\u2019s profile</span>
          <span class="recap-value ${grades.cls}">${Math.round(alignmentScore)} / 100 — ${grades.txt}</span>
        </div>
        ${biggestKey && Math.abs(biggestDiff) >= 5 ? `
        <div class="recap-row">
          <span class="recap-label">Biggest gap</span>
          <span class="recap-value warn">${Math.abs(biggestDiff)} pts ${direction} on ${biggestName}</span>
        </div>
        ` : ''}
        <div class="recap-row">
          <span class="recap-label">Client satisfaction trend</span>
          <span class="recap-value">${Math.round(slot.satisfaction)} / 100</span>
        </div>
      </div>
    `;
  },

  renderLog() {
    const list = document.getElementById('log-list');
    if (!list) return;
    list.innerHTML = '';
    const items = this.currentSlot.log.slice().reverse();
    items.forEach(entry => {
      const row = document.createElement('div');
      row.className = 'log-item';
      const retHtml = entry.return !== null && entry.return !== undefined
        ? `<span class="log-return ${entry.return >= 0 ? 'positive' : 'negative'}">${fmtPct(entry.return * 100)}</span>`
        : '';
      row.innerHTML = `
        <span class="log-month">${entry.month === 0 ? 'Start' : 'Month ' + entry.month}</span>
        <span class="log-text">${escapeHtml(entry.text)}</span>
        ${retHtml}
      `;
      list.appendChild(row);
    });
  },

  renderChart() {
    const ctx = document.getElementById('portfolio-chart');
    if (!ctx || !window.Chart) return;
    if (this.chart) this.chart.destroy();
    const data = this.currentSlot.history;

    // Read theme colors from CSS variables so chart matches light/dark mode
    const styles = getComputedStyle(document.documentElement);
    const lineColor = styles.getPropertyValue('--chart-line').trim() || '#8b6914';
    const fillColor = styles.getPropertyValue('--chart-fill').trim() || 'rgba(139, 105, 20, 0.08)';
    const gridColor = styles.getPropertyValue('--border').trim() || '#e8e6e0';
    const tickColor = styles.getPropertyValue('--text-muted').trim() || '#6b6b6b';

    this.chart = new Chart(ctx, {
      type: 'line',
      data: {
        labels: data.map(d => d.month === 0 ? 'Start' : 'M' + d.month),
        datasets: [{
          label: 'Portfolio value',
          data: data.map(d => d.value),
          borderColor: lineColor,
          backgroundColor: fillColor,
          fill: true,
          tension: 0.25,
          pointRadius: 2,
          pointHoverRadius: 5,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => fmtMoney(ctx.parsed.y)
            }
          }
        },
        scales: {
          y: {
            ticks: { callback: v => fmtMoney(v), font: { size: 11 }, color: tickColor },
            grid: { color: gridColor }
          },
          x: {
            ticks: { font: { size: 11 }, maxRotation: 0, autoSkip: true, maxTicksLimit: 12, color: tickColor },
            grid: { display: false }
          }
        }
      }
    });
  },

  // ============ Core game mechanic ============
  advanceMonth() {
    const slot = this.currentSlot;
    const total = Object.values(slot.allocation).reduce((a, b) => a + b, 0);
    if (total !== 100 || slot.finished) return;

    // Pick a random news event
    const event = NEWS_EVENTS[Math.floor(Math.random() * NEWS_EVENTS.length)];

    // Calculate weighted return AND track per-asset return for impact display
    let weightedReturn = 0;
    const perAssetReturn = {};
    ASSETS.forEach(asset => {
      const weight = slot.allocation[asset.id] / 100;
      const baseline = asset.baseReturn + (Math.random() - 0.5) * asset.baseVolatility;
      const eventImpact = event.impact[asset.id] || 0;
      const r = baseline + eventImpact;
      perAssetReturn[asset.id] = r;
      weightedReturn += weight * r;
    });

    // Update portfolio value
    const valueBefore = slot.portfolioValue;
    slot.portfolioValue = valueBefore * (1 + weightedReturn);

    // Update satisfaction (alignment + recent performance)
    const ideal = slot.client.idealAllocation;
    let dist = 0;
    Object.keys(ideal).forEach(k => {
      dist += Math.abs((ideal[k] || 0) - (slot.allocation[k] || 0));
    });
    const alignmentScore = Math.max(0, 100 - dist);
    const returnScore = Math.max(0, Math.min(100, 50 + weightedReturn * 800));
    const target = GAME_CONFIG.satisfactionWeight.alignment * alignmentScore +
                   GAME_CONFIG.satisfactionWeight.returns * returnScore;
    // Smooth toward target
    slot.satisfaction = slot.satisfaction * 0.6 + target * 0.4;

    // Track per-month metrics for end-game report
    if (!slot.monthlyMetrics) slot.monthlyMetrics = [];
    slot.monthlyMetrics.push({
      month: slot.currentMonth,
      return: weightedReturn,
      alignment: alignmentScore,
      satisfaction: slot.satisfaction,
      eventId: event.id,
      eventSentiment: event.sentiment
    });

    // Increment month
    slot.currentMonth += 1;

    // Record history
    slot.history.push({ month: slot.currentMonth - 1, value: slot.portfolioValue });

    // Save event with per-asset returns so we can show impact arrows
    slot.lastEvent = {
      month: slot.currentMonth - 1,
      headline: event.headline,
      body: event.body,
      sentiment: event.sentiment,
      return: weightedReturn,
      perAssetReturn: perAssetReturn,
      lesson: event.lesson
    };

    // Add to log
    slot.log.push({
      month: slot.currentMonth - 1,
      text: event.headline,
      return: weightedReturn
    });

    // Check finish
    if (slot.currentMonth > GAME_CONFIG.totalMonths) {
      slot.finished = true;
      slot.currentMonth = GAME_CONFIG.totalMonths;
    }

    Storage.saveSlot(slot);

    // Re-render game view (preserve scroll)
    const scrollY = window.scrollY;
    this.render();
    window.scrollTo(0, scrollY);

    // Briefly flash the per-asset impact arrows
    this.flashAssetImpacts(perAssetReturn);

    if (slot.finished) this.showGameOver();
  },

  flashAssetImpacts(perAssetReturn) {
    const wrap = document.getElementById('alloc-sliders');
    if (!wrap) return;
    ASSETS.forEach(asset => {
      const r = perAssetReturn[asset.id];
      if (r === undefined) return;
      const rows = wrap.querySelectorAll('.alloc-row');
      rows.forEach(row => {
        const inp = row.querySelector('input[type=range]');
        if (!inp || inp.getAttribute('data-id') !== asset.id) return;
        // Remove any existing impact element
        const existing = row.querySelector('.alloc-impact');
        if (existing) existing.remove();
        const span = document.createElement('span');
        const pct = (r * 100).toFixed(1);
        const klass = r > 0.002 ? 'up' : r < -0.002 ? 'down' : 'flat';
        const arrow = klass === 'up' ? '↑' : klass === 'down' ? '↓' : '·';
        span.className = 'alloc-impact ' + klass;
        span.textContent = arrow + ' ' + (r >= 0 ? '+' : '') + pct + '%';
        row.appendChild(span);
        // Auto-remove after animation completes
        setTimeout(() => { if (span.parentNode) span.remove(); }, 2400);
      });
    });
  },

  showGameOver() {
    const slot = this.currentSlot;
    const months = GAME_CONFIG.totalMonths;
    const totalRet = ((slot.portfolioValue / slot.initialValue) - 1) * 100;
    const annualizedRet = (Math.pow(slot.portfolioValue / slot.initialValue, 12 / months) - 1) * 100;

    // Compute average alignment across the engagement
    const metrics = slot.monthlyMetrics || [];
    const avgAlignment = metrics.length
      ? metrics.reduce((s, m) => s + m.alignment, 0) / metrics.length
      : 50;
    // Worst single-month return
    let worstMonth = null, bestMonth = null;
    metrics.forEach(m => {
      if (!worstMonth || m.return < worstMonth.return) worstMonth = m;
      if (!bestMonth || m.return > bestMonth.return) bestMonth = m;
    });
    // Volatility — std dev of monthly returns
    const meanRet = metrics.length ? metrics.reduce((s, m) => s + m.return, 0) / metrics.length : 0;
    const variance = metrics.length
      ? metrics.reduce((s, m) => s + Math.pow(m.return - meanRet, 2), 0) / metrics.length
      : 0;
    const monthlyStd = Math.sqrt(variance);
    const annualizedVol = monthlyStd * Math.sqrt(12) * 100;

    // Letter grade weighted toward satisfaction (which captures both alignment + returns)
    const finalSat = slot.satisfaction;
    const grade = finalSat >= 82 ? 'A' :
                  finalSat >= 70 ? 'B' :
                  finalSat >= 55 ? 'C' :
                  finalSat >= 40 ? 'D' : 'F';

    // Renewal verdict
    let verdictTitle, verdictBody;
    if (finalSat >= 75 && avgAlignment >= 70) {
      verdictTitle = 'Yes — they renew enthusiastically.';
      verdictBody = `${slot.client.name.split(' ')[0]} feels you understood their situation and built a portfolio that matched their needs. They\u2019ll refer you to friends.`;
    } else if (finalSat >= 60) {
      verdictTitle = 'Yes — but with some doubts.';
      verdictBody = `${slot.client.name.split(' ')[0]} stays, but isn\u2019t certain you\u2019re the best fit. One bad year could change their mind.`;
    } else if (finalSat >= 45) {
      verdictTitle = 'Maybe — they\u2019re shopping around.';
      verdictBody = `${slot.client.name.split(' ')[0]} is talking to other advisors. Returns weren\u2019t the issue — alignment was. They didn\u2019t feel understood.`;
    } else {
      verdictTitle = 'No — they leave for another firm.';
      verdictBody = `${slot.client.name.split(' ')[0]} feels the portfolio never matched what they actually needed. The relationship couldn\u2019t survive that disconnect.`;
    }

    // Build "what went well / could improve" lists
    const points = [];
    if (totalRet > 10) points.push({ cls: 'good', txt: `Strong total return of ${fmtPct(totalRet)} over the engagement.` });
    else if (totalRet > 0) points.push({ cls: 'good', txt: `Positive total return of ${fmtPct(totalRet)} — the portfolio grew.` });
    else points.push({ cls: 'bad', txt: `Negative total return of ${fmtPct(totalRet)} — the portfolio shrank.` });

    if (avgAlignment >= 80) points.push({ cls: 'good', txt: `Average alignment of ${Math.round(avgAlignment)}/100 — you stayed close to the client\u2019s profile throughout.` });
    else if (avgAlignment >= 60) points.push({ cls: 'note', txt: `Average alignment of ${Math.round(avgAlignment)}/100 — close enough, but you drifted at times.` });
    else points.push({ cls: 'bad', txt: `Average alignment of ${Math.round(avgAlignment)}/100 — the portfolio rarely matched what this client actually needed.` });

    if (annualizedVol < 10) points.push({ cls: 'good', txt: `Low volatility (${annualizedVol.toFixed(1)}% annualized) — the client felt steady.` });
    else if (annualizedVol < 16) points.push({ cls: 'note', txt: `Moderate volatility (${annualizedVol.toFixed(1)}% annualized) — typical for a balanced portfolio.` });
    else points.push({ cls: 'bad', txt: `High volatility (${annualizedVol.toFixed(1)}% annualized) — many sleepless nights for the client.` });

    if (worstMonth && worstMonth.return < -0.06) points.push({ cls: 'note', txt: `Worst month: ${(worstMonth.return*100).toFixed(1)}% (month ${worstMonth.month}). Could you have positioned differently for downside protection?` });
    if (bestMonth && bestMonth.return > 0.06) points.push({ cls: 'note', txt: `Best month: +${(bestMonth.return*100).toFixed(1)}% (month ${bestMonth.month}). Riding upside is easy; surviving downside is the harder skill.` });

    // Specific client-aware feedback
    const c = slot.client;
    const ideal = c.idealAllocation || {};
    const finalAlloc = slot.allocation;
    Object.keys(ideal).forEach(k => {
      const diff = (finalAlloc[k] || 0) - (ideal[k] || 0);
      if (Math.abs(diff) >= 20) {
        const assetName = (ASSETS.find(x => x.id === k) || {}).name || k;
        const dir = diff > 0 ? 'overweighted' : 'underweighted';
        points.push({ cls: 'bad', txt: `You ended ${Math.abs(diff)} points ${dir} on ${assetName}. For ${c.name.split(' ')[0]}, that was a meaningful mismatch.` });
      }
    });

    const news = document.getElementById('news-area');
    const recap = document.getElementById('recap-area');
    if (recap) recap.innerHTML = '';
    if (news) {
      news.innerHTML = `
        <div class="end-report">
          <div class="end-header">
            <h2>Engagement complete</h2>
            <div class="end-sub">${months} months managing ${escapeHtml(c.name)}</div>
          </div>

          <div class="end-grade-row">
            <div class="end-grade">${grade}</div>
            <div class="end-verdict">
              <div class="end-verdict-title">${escapeHtml(verdictTitle)}</div>
              <div class="end-verdict-body">${escapeHtml(verdictBody)}</div>
            </div>
          </div>

          <div class="end-metrics-grid">
            <div class="end-metric">
              <div class="end-metric-label">Final portfolio</div>
              <div class="end-metric-value">${fmtMoney(slot.portfolioValue)}</div>
            </div>
            <div class="end-metric">
              <div class="end-metric-label">Total return</div>
              <div class="end-metric-value ${totalRet >= 0 ? 'positive' : 'negative'}">${fmtPct(totalRet)}</div>
            </div>
            <div class="end-metric">
              <div class="end-metric-label">Annualized return</div>
              <div class="end-metric-value ${annualizedRet >= 0 ? 'positive' : 'negative'}">${fmtPct(annualizedRet)}</div>
            </div>
            <div class="end-metric">
              <div class="end-metric-label">Avg alignment</div>
              <div class="end-metric-value">${Math.round(avgAlignment)} / 100</div>
            </div>
            <div class="end-metric">
              <div class="end-metric-label">Final satisfaction</div>
              <div class="end-metric-value">${Math.round(finalSat)} / 100</div>
            </div>
            <div class="end-metric">
              <div class="end-metric-label">Annualized volatility</div>
              <div class="end-metric-value">${annualizedVol.toFixed(1)}%</div>
            </div>
          </div>

          <div class="end-section">
            <h3>What you should learn from this engagement</h3>
            <ul class="end-points-list">
              ${points.map(p => `<li class="${p.cls}">${escapeHtml(p.txt)}</li>`).join('')}
            </ul>
          </div>

          <div class="end-actions">
            <button class="btn btn-primary" id="back-to-careers-btn">Back to careers</button>
          </div>
        </div>
      `;
      document.getElementById('back-to-careers-btn').addEventListener('click', () => {
        this.view = 'slots';
        this.currentSlot = null;
        if (this.chart) { this.chart.destroy(); this.chart = null; }
        this.render();
      });
    }
  }
};

// Helpers
function getInitials(name) {
  return name.split(' ')
    .filter(s => s.length > 0 && s[0].match(/[A-Za-z]/))
    .map(s => s[0])
    .slice(0, 2)
    .join('')
    .toUpperCase();
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

// ===== Tooltip explanation helpers =====
// Each returns a short, client-specific explanation of what a fact means
// in plain English. Used by the game view tooltips.

function timeHorizonExplanation(c) {
  const h = (c.timeHorizon || '').toLowerCase();
  if (h.includes('multi-generational') || h.includes('perpetual')) {
    return 'This client thinks in generations, not years. Their portfolio can ride out bad decades because the money is for grandchildren and beyond.';
  }
  if (h.includes('30+') || h.includes('35+') || h.includes('25-30')) {
    return 'A very long horizon. Short-term volatility almost doesn\u2019t matter — what matters is long-term compounding.';
  }
  if (h.includes('20+') || h.includes('20-25')) {
    return 'Long horizon. The client can afford meaningful stock exposure since they have decades for markets to recover from any drawdown.';
  }
  if (h.includes('15-20') || h.includes('15\u201320')) {
    return 'Medium-long horizon. Some growth assets make sense, but the client is closer to needing the money so big drawdowns hurt more.';
  }
  if (h.includes('25+')) {
    return 'A long horizon — likely retirement spending across both partners\u2019 lifetimes. Allows for some growth, but income reliability matters too.';
  }
  return 'Time horizon shapes everything. Longer horizons can hold more stocks; shorter horizons need more bonds and cash for safety.';
}

function riskExplanation(c) {
  const r = (c.riskTolerance || '').toLowerCase();
  if (r.includes('aggressive') && !r.includes('moderate')) {
    return 'Comfortable with big swings in pursuit of higher long-term returns. Stocks-heavy portfolios are appropriate.';
  }
  if (r.includes('moderate-aggressive')) {
    return 'Willing to take meaningful risk but wants some ballast. Heavy on stocks, with bonds and alternatives for stability.';
  }
  if (r.includes('moderate-conservative')) {
    return 'Wants steady growth but values stability. Balanced toward bonds and income-producing assets.';
  }
  if (r.includes('conservative')) {
    return 'Prioritizes preserving capital over growing it. Bonds, cash, and low-volatility assets dominate.';
  }
  if (r.includes('learning')) {
    return 'New to wealth — needs a sensible diversified starting point they can understand and stick with through ups and downs.';
  }
  return 'Reflects how comfortable the client is with seeing their portfolio drop in a bad year. Higher tolerance allows more growth assets.';
}

function ageExplanation(c) {
  const a = c.age;
  if (a == null) return 'Age helps determine time horizon and how much risk the client can absorb.';
  if (a < 35) return 'Young client — decades of compounding ahead. Even after big market drops, there\u2019s plenty of time to recover.';
  if (a < 50) return 'Peak earning years. Likely still adding capital, with 15+ years before drawdowns matter most.';
  if (a < 65) return 'Approaching or in early retirement. The portfolio matters more than future income; preservation starts to outweigh growth.';
  if (a < 75) return 'Retired or nearly so. The portfolio is funding lifestyle. Sequence of returns risk (bad years early) matters a lot.';
  return 'Late-life client. Income reliability and legacy planning often outweigh growth.';
}

function netWorthExplanation(c) {
  const nw = c.netWorth;
  if (nw >= 100000000) return 'Ultra-high net worth — typically served by family offices. Asset diversification spans private markets, real estate, and alternatives at meaningful size.';
  if (nw >= 30000000) return 'Ultra-high net worth tier. Access to institutional-grade investments and complex tax/estate strategies.';
  if (nw >= 10000000) return 'Very high net worth. The client can afford meaningful diversification across asset classes and access to most private market opportunities.';
  if (nw >= 5000000) return 'High net worth. Has the scale for a properly diversified portfolio across all major asset classes.';
  return 'High net worth — large enough to need professional guidance but where every allocation decision moves real dollars.';
}

// Boot
window.App = App;
document.addEventListener('DOMContentLoaded', () => {
  App.init();
  // Initialize advisor (only if its root element exists on this page)
  if (typeof Advisor !== 'undefined' && document.getElementById('advisor-root')) {
    Advisor.init();
  }
});

// Redraw chart when the user toggles theme so colors stay in sync
document.addEventListener('themechange', () => {
  if (App.view === 'game' && App.currentSlot) {
    App.renderChart();
  }
});
