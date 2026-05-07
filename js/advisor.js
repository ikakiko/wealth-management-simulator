// =====================================================
// Wealth Sim — Advisor
// Rules-based contextual advice. NOT an LLM.
// All responses are functions of (slot state).
// Designed to guide thinking, never give "the answer".
// =====================================================

const Advisor = {
  panelOpen: false,
  history: [],     // [{q: string, a: string}]

  // Question categories — keys map to handler functions below
  questions: [
    {
      category: 'About this client',
      items: [
        { id: 'whatNeeds',     label: 'What does this client really need?' },
        { id: 'biggestRisk',   label: 'What\u2019s their biggest risk?' },
        { id: 'liquidity',     label: 'How much should be liquid?' },
        { id: 'horizonAdvice', label: 'How should time horizon shape this?' }
      ]
    },
    {
      category: 'About my allocation',
      items: [
        { id: 'tooAggressive',  label: 'Am I too aggressive?' },
        { id: 'tooConservative',label: 'Am I too conservative?' },
        { id: 'biggestGap',     label: 'What\u2019s my biggest mismatch?' },
        { id: 'concentration',  label: 'Am I too concentrated anywhere?' }
      ]
    },
    {
      category: 'About this month',
      items: [
        { id: 'newsMeaning',  label: 'What does this news mean for me?' },
        { id: 'shouldReact',  label: 'Should I react to this event?' },
        { id: 'lessonRecap',  label: 'What\u2019s the lesson here?' }
      ]
    },
    {
      category: 'Concepts',
      items: [
        { id: 'diversification', label: 'What\u2019s diversification, really?' },
        { id: 'whyBonds',        label: 'Why hold bonds at all?' },
        { id: 'whyAlts',         label: 'What are alternatives for?' },
        { id: 'rebalance',       label: 'When should I rebalance?' }
      ]
    }
  ],

  // ============ Response handlers ============
  // Each takes (slot) and returns a string. Always 2-4 sentences.
  // Should guide thinking, never give a literal allocation answer.

  responders: {
    whatNeeds(slot) {
      const c = slot.client;
      const goalText = c.goals && c.goals.length ? c.goals[0].toLowerCase() : 'their stated goals';
      return `Read the client blurb again — what they say and what they need are sometimes different. ${c.name.split(' ')[0]} explicitly wants to "${goalText}", but think about the unstated needs: who depends on this money? What could go wrong in their life that the portfolio needs to absorb?`;
    },

    biggestRisk(slot) {
      const c = slot.client;
      // Heuristic: identify the most distinctive risk factor
      if (c.career && c.career.toLowerCase().includes('real estate')) {
        return `${c.name.split(' ')[0]}\u2019s wealth is already heavily tied to real estate cycles. The biggest risk isn\u2019t market volatility — it\u2019s a real estate downturn that hits both their business AND their portfolio at the same time.`;
      }
      if (c.career && (c.career.toLowerCase().includes('startup') || c.career.toLowerCase().includes('tech'))) {
        return `Concentration in one company or sector is the silent killer. Their wealth came from one thing — building a portfolio that mirrors that exposure compounds the risk instead of reducing it.`;
      }
      if (c.age && c.age >= 65) {
        return `At ${c.age}, the biggest risk is sequence-of-returns: a bad year early in retirement is much worse than a bad year late. Withdrawals from a falling portfolio damage long-term sustainability.`;
      }
      if (c.career && c.career.toLowerCase().includes('trust')) {
        return `For a perpetual trust, the slow risk is inflation. Pure bonds feel safe but lose purchasing power over decades. The bigger risk is being too conservative, not too aggressive.`;
      }
      if (c.netWorth >= 100000000) {
        return `For an UHNW client, the risk isn\u2019t running out of money — it\u2019s permanent capital loss. A 30% drawdown on $100M+ is recoverable in time, but only if you don\u2019t sell at the bottom. Build a portfolio you can hold through anything.`;
      }
      return `Think about what this client cannot tolerate, not what they say they can. ${c.name.split(' ')[0]}\u2019s biggest risk is whatever scenario would force them to sell at the worst time.`;
    },

    liquidity(slot) {
      const c = slot.client;
      if (c.liquidityHint) {
        const pct = ((c.liquidityHint.amount / c.netWorth) * 100).toFixed(1);
        return `${c.liquidityHint.label}. That\u2019s roughly ${pct}% of the portfolio. Cash + short-term bonds together should comfortably cover known near-term needs — anything held in stocks for short-term needs is a gamble.`;
      }
      return `Most clients should keep 6-12 months of expected withdrawals in cash, plus enough in bonds to cover anything they might need in the next 3-5 years. Stocks are for money they don\u2019t need soon.`;
    },

    horizonAdvice(slot) {
      const c = slot.client;
      const h = (c.timeHorizon || '').toLowerCase();
      if (h.includes('multi') || h.includes('perpetual')) {
        return `A multi-generational horizon means decades of compounding matter more than any single year. Stocks should be a meaningful slice — but real estate and alternatives provide ballast across generations.`;
      }
      if (h.includes('30+') || h.includes('35+') || h.includes('25+')) {
        return `Long horizons reward patience. Short-term volatility almost doesn\u2019t matter — what matters is letting compounding work. Underweighting growth assets here is the bigger risk than being aggressive.`;
      }
      if (h.includes('15') || h.includes('20')) {
        return `Medium-long horizon. Enough time for stocks to recover from drawdowns, but the client is closer to needing the money — bond allocation should be meaningful, not minimal.`;
      }
      return `Match the asset to the timeline. Money needed in 1-3 years should never be in stocks. Money needed in 20+ years almost always should be.`;
    },

    tooAggressive(slot) {
      const ideal = slot.client.idealAllocation || {};
      const a = slot.allocation;
      const yourGrowth = (a.stocks || 0) + (a.alternatives || 0);
      const idealGrowth = (ideal.stocks || 0) + (ideal.alternatives || 0);
      const diff = yourGrowth - idealGrowth;
      if (diff > 15) {
        return `Your growth assets (stocks + alternatives) total ${yourGrowth}%. That\u2019s ${diff} points above what this client\u2019s profile suggests. Ask yourself: would they still trust you after a 30% drawdown in a single year?`;
      }
      if (diff > 5) {
        return `You\u2019re modestly above what this client\u2019s profile calls for in growth assets. Not necessarily wrong — but be ready to defend the choice. What\u2019s your reasoning?`;
      }
      return `Your growth allocation looks reasonable for this client. The bigger question isn\u2019t aggression — it\u2019s whether the mix matches what they actually need across their full set of goals.`;
    },

    tooConservative(slot) {
      const ideal = slot.client.idealAllocation || {};
      const a = slot.allocation;
      const yourSafe = (a.bonds || 0) + (a.cash || 0);
      const idealSafe = (ideal.bonds || 0) + (ideal.cash || 0);
      const diff = yourSafe - idealSafe;
      if (diff > 15) {
        return `Bonds + cash total ${yourSafe}% — that\u2019s ${diff} points above this client\u2019s profile. Over a long horizon, that much safety often means underperforming inflation. Conservative isn\u2019t the same as safe.`;
      }
      if (diff > 5) {
        return `You\u2019re leaning a bit defensive. That can be fine if you\u2019re expecting trouble or if recent events spooked you — but the long-term cost of holding too much cash compounds.`;
      }
      return `Your defensive allocation looks reasonable for this client\u2019s profile. The trick is matching the safety-asset slice to actual short-term needs, not to your own anxiety.`;
    },

    biggestGap(slot) {
      const ideal = slot.client.idealAllocation || {};
      const a = slot.allocation;
      let biggestKey = null, biggestDiff = 0;
      Object.keys(ideal).forEach(k => {
        const d = (a[k] || 0) - (ideal[k] || 0);
        if (Math.abs(d) > Math.abs(biggestDiff)) { biggestDiff = d; biggestKey = k; }
      });
      if (!biggestKey || Math.abs(biggestDiff) < 5) {
        return `Your allocation is well-aligned with this client\u2019s profile — no single asset is meaningfully off. That\u2019s good. Now your job is to hold steady, not chase recent news.`;
      }
      const assetName = (ASSETS.find(x => x.id === biggestKey) || {}).name || biggestKey;
      const direction = biggestDiff > 0 ? 'overweight' : 'underweight';
      return `You\u2019re ${Math.abs(biggestDiff)} points ${direction} on ${assetName}. That\u2019s the biggest gap from this client\u2019s profile. Ask yourself why — is there a reason you\u2019re betting against the framework, or did it drift unintentionally?`;
    },

    concentration(slot) {
      const a = slot.allocation;
      const max = Math.max(...Object.values(a));
      const maxKey = Object.keys(a).find(k => a[k] === max);
      const maxName = (ASSETS.find(x => x.id === maxKey) || {}).name || maxKey;
      if (max >= 70) {
        return `${max}% in ${maxName} is heavy concentration. Even if you\u2019re right about that asset, one bad year would dominate the portfolio. Concentration multiplies both wins AND losses.`;
      }
      if (max >= 55) {
        return `${maxName} is your largest position at ${max}%. That\u2019s aggressive but not extreme. Make sure it matches the client\u2019s profile and isn\u2019t just where you happen to feel confident.`;
      }
      return `Your largest single position is ${max}% in ${maxName}. That\u2019s a healthy spread — no single asset can sink the portfolio.`;
    },

    newsMeaning(slot) {
      const e = slot.lastEvent;
      if (!e) return `No recent news yet. Once you advance a month, ask this question to think through what just happened.`;
      const sent = e.sentiment === 'bullish' ? 'helpful' : e.sentiment === 'bearish' ? 'painful' : 'neutral';
      return `"${e.headline}" was ${sent} for risk assets this month. The lesson the news teaches is real, but the right question is: does it change anything about your client\u2019s long-term needs? Usually the answer is no.`;
    },

    shouldReact(slot) {
      const e = slot.lastEvent;
      if (!e) return `Without recent news, the answer is: probably not. Holding a well-built portfolio is harder and more valuable than constantly tweaking it.`;
      return `Reacting to one month\u2019s news is almost always a mistake. The portfolio should be built for a range of scenarios — including the one that just happened. If a single event makes you want to overhaul everything, the original allocation was probably wrong.`;
    },

    lessonRecap(slot) {
      const e = slot.lastEvent;
      if (!e) return `Lessons appear after each news event. Advance a month to get one.`;
      return e.lesson;
    },

    diversification(slot) {
      return `Diversification means owning things that DON\u2019T move together. Five different tech stocks aren\u2019t diversified — they\u2019ll all crash in a tech selloff. Stocks + bonds + real estate + alternatives are diversified because they react differently to the same events.`;
    },

    whyBonds(slot) {
      return `Bonds do three jobs: they pay reliable income, they soften losses when stocks fall, and they give you "dry powder" — money you can deploy when stocks get cheap. Even aggressive portfolios usually hold some bonds for the second job.`;
    },

    whyAlts(slot) {
      return `Alternatives (private equity, hedge funds, gold, etc.) exist to provide returns that don\u2019t depend on the stock market behaving. When traditional markets struggle, well-chosen alternatives can hold value or even rise. The downside: they\u2019re less liquid and harder to value.`;
    },

    rebalance(slot) {
      return `Rebalance when your allocation drifts meaningfully from target — usually 5%+ off in any single asset. Constant tweaking creates costs and bad decisions. Reacting to news is the opposite of rebalancing; rebalancing is mechanical.`;
    }
  },

  // ============ UI ============

  init() {
    const root = document.getElementById('advisor-root');
    if (!root) return;
    root.innerHTML = this.markup();
    this.bind();
  },

  markup() {
    return `
      <button id="advisor-toggle" class="advisor-toggle" aria-label="Open advisor">
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
        </svg>
        <span>Coach</span>
      </button>
      <aside id="advisor-panel" class="advisor-panel" aria-hidden="true">
        <header class="advisor-header">
          <div>
            <strong>Coach</strong>
            <div class="advisor-sub">Ask a question to think through your decisions.</div>
          </div>
          <button id="advisor-close" class="advisor-close" aria-label="Close">×</button>
        </header>
        <div id="advisor-conversation" class="advisor-conversation"></div>
        <div id="advisor-questions" class="advisor-questions"></div>
      </aside>
    `;
  },

  bind() {
    const toggle = document.getElementById('advisor-toggle');
    const close = document.getElementById('advisor-close');
    if (toggle) toggle.addEventListener('click', () => this.openPanel());
    if (close) close.addEventListener('click', () => this.closePanel());
    this.renderQuestions();
    this.renderConversation();
  },

  openPanel() {
    this.panelOpen = true;
    const p = document.getElementById('advisor-panel');
    if (p) { p.classList.add('open'); p.setAttribute('aria-hidden', 'false'); }
  },

  closePanel() {
    this.panelOpen = false;
    const p = document.getElementById('advisor-panel');
    if (p) { p.classList.remove('open'); p.setAttribute('aria-hidden', 'true'); }
  },

  renderQuestions() {
    const el = document.getElementById('advisor-questions');
    if (!el) return;
    el.innerHTML = this.questions.map(group => `
      <div class="advisor-group">
        <h5>${group.category}</h5>
        <div class="advisor-q-list">
          ${group.items.map(q => `<button class="advisor-q" data-q="${q.id}">${q.label}</button>`).join('')}
        </div>
      </div>
    `).join('');
    el.querySelectorAll('.advisor-q').forEach(btn => {
      btn.addEventListener('click', e => this.askQuestion(e.target.getAttribute('data-q'), e.target.textContent));
    });
  },

  askQuestion(qid, label) {
    const slot = (window.App && window.App.currentSlot) ? window.App.currentSlot : null;
    if (!slot) {
      this.history.push({ q: label, a: 'Start a game first — coach answers depend on the active client.' });
    } else {
      const fn = this.responders[qid];
      const answer = fn ? fn(slot) : 'No response available for that question.';
      this.history.push({ q: label, a: answer });
    }
    this.renderConversation();
  },

  renderConversation() {
    const el = document.getElementById('advisor-conversation');
    if (!el) return;
    if (this.history.length === 0) {
      el.innerHTML = `
        <div class="advisor-empty">
          <p>I won\u2019t hand you the answer — but I\u2019ll help you think through your decisions like a real wealth manager would.</p>
          <p style="font-size:12px;color:var(--text-muted);margin-top:8px;">Pick a question below to start.</p>
        </div>
      `;
      return;
    }
    el.innerHTML = this.history.map(turn => `
      <div class="advisor-turn">
        <div class="advisor-q-bubble">${escapeAdvisorHtml(turn.q)}</div>
        <div class="advisor-a-bubble">${escapeAdvisorHtml(turn.a)}</div>
      </div>
    `).join('');
    // Scroll to bottom
    el.scrollTop = el.scrollHeight;
  }
};

function escapeAdvisorHtml(s) {
  if (s == null) return '';
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#039;');
}
