# Wealth Sim

A web-based simulation game that teaches the basics of wealth management. Players take on randomized high-net-worth clients, build portfolios, react to monthly economic news, and learn how real wealth managers think about risk, time horizon, and goals.

Built as vanilla HTML / CSS / JavaScript — no build step, no framework, no dependencies except Chart.js loaded from a CDN. Drop the folder onto any static host and it works.

## Project structure

```
wealth-sim/
├── index.html       Home / landing page
├── learn.html       Beginner-friendly concept guide
├── play.html        Game shell (loads app.js)
├── css/
│   └── styles.css   All styling
├── js/
│   ├── data.js      Clients, news events, asset definitions
│   ├── storage.js   Save slot management (localStorage)
│   └── app.js       Game logic and views
└── README.md
```

## Running locally

The simplest way:

```bash
# In the wealth-sim folder
python3 -m http.server 8000
```

Then open `http://localhost:8000` in your browser.

You can also just double-click `index.html` to open it in your browser — that mostly works, though some browsers restrict localStorage on `file://` URLs. The Python server is safer.

## Deploying to the web

### Option A — Netlify (easiest, ~2 minutes)

1. Sign up at netlify.com (free)
2. Drag the `wealth-sim` folder onto the Netlify dashboard
3. You get a live URL instantly

### Option B — GitHub Pages (free, looks good on a resume)

1. Create a new GitHub repo named something like `wealth-sim`
2. Push the contents of this folder to it
3. Go to Settings → Pages → Source → main branch → root
4. Your site is live at `https://<your-username>.github.io/wealth-sim/`

### Option C — Vercel (also great for Next.js if you migrate later)

1. Sign up at vercel.com
2. `npm i -g vercel` then `vercel` in this folder
3. Live URL in seconds

## How the game works

### Save slots
Each save slot is an independent game — like Minecraft worlds. Up to 6 at a time. Stored in browser localStorage.

### Client selection
When you start a new career, the game randomly picks 3 clients from the pool in `data.js`. You read their profiles and choose one. Each client has different goals, time horizons, risk tolerance, and an "ideal allocation" the game uses for satisfaction scoring.

### Monthly progression
Each month you set the portfolio allocation (must total 100%), click "Advance one month," and a random news event hits. Your portfolio's return is calculated from each asset class's base return plus the news event's impact, weighted by your allocation. Client satisfaction is updated based on (a) how well your allocation matches their ideal, and (b) recent performance.

### Game length
36 months (3 years) per client engagement.

## Customizing the game

### Add a new client
In `js/data.js`, add an object to `CLIENT_TEMPLATES` with the same shape as the existing ones. Make sure `idealAllocation` percentages sum to 100.

### Add a news event
In `js/data.js`, add an object to `NEWS_EVENTS`. The `impact` values are *additional* monthly return on each asset class on top of the baseline. Try values between -0.07 and +0.05 for realism. `sentiment` should be 'bullish', 'bearish', or 'neutral' — it controls the colored stripe on the news card.

### Tune the game balance
- `GAME_CONFIG.totalMonths` — length of an engagement
- `GAME_CONFIG.satisfactionWeight` — how much alignment vs. returns matter to the client
- Each asset's `baseReturn` and `baseVolatility` — annualized expected return divided by 12

## Ideas for v2

- Life events (divorce, inheritance, medical emergency) that hit mid-game
- Tax-aware accounts (taxable vs. retirement) with different rules
- A knowledge-check quiz between months
- Historical scenario mode (replay 2008, 2020, etc. with real data)
- Multiple clients per career — build a book of business over time
- Reputation system, leaderboard, sharable career summary

## Tech notes

- No framework, no build step, no npm install. Just HTML/CSS/JS.
- One external dependency: Chart.js from jsdelivr CDN.
- All state in localStorage. Clear it from devtools (Application → Local Storage) to reset.
- ES6+ JavaScript. Should work in any modern browser.
- Mobile responsive, though the game is more comfortable on desktop.

## Not financial advice

Numbers in this game are simplified for teaching. Real markets are messier and harder to predict. This is a learning tool, not investment guidance.
