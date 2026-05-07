// =====================================================
// Wealth Sim — Game Data
// All client profiles, news events, and asset classes
// =====================================================

// --- Asset classes (beginner-friendly names) ---
const ASSETS = [
  {
    id: 'stocks',
    name: 'Stocks',
    color: '#1e40af',
    description: 'Pieces of ownership in companies. Higher long-term growth, but values swing a lot in the short term.',
    baseReturn: 0.008,   // monthly average ~10% annual
    baseVolatility: 0.04
  },
  {
    id: 'bonds',
    name: 'Bonds',
    color: '#15803d',
    description: 'Loans to companies or governments that pay interest. Steadier than stocks, but lower long-term returns.',
    baseReturn: 0.004,   // ~5% annual
    baseVolatility: 0.012
  },
  {
    id: 'realEstate',
    name: 'Real Estate',
    color: '#b45309',
    description: 'Property investments — homes, apartments, office buildings. Tend to keep up with inflation.',
    baseReturn: 0.005,
    baseVolatility: 0.02
  },
  {
    id: 'alternatives',
    name: 'Alternatives',
    color: '#7c2d12',
    description: 'Things outside the usual mix — private companies, hedge funds, gold, art. Help when traditional markets struggle.',
    baseReturn: 0.005,
    baseVolatility: 0.025
  },
  {
    id: 'cash',
    name: 'Cash & Savings',
    color: '#6b6b6b',
    description: 'Money in high-yield savings or money market funds. Safe and ready to spend, but barely grows.',
    baseReturn: 0.003,   // ~3.5% annual
    baseVolatility: 0.001
  }
];

// --- Allocation presets ---
const PRESETS = {
  conservative: { stocks: 25, bonds: 45, realEstate: 10, alternatives: 5,  cash: 15, label: 'Conservative' },
  balanced:     { stocks: 50, bonds: 25, realEstate: 10, alternatives: 10, cash: 5,  label: 'Balanced'    },
  growth:       { stocks: 70, bonds: 10, realEstate: 10, alternatives: 8,  cash: 2,  label: 'Growth'      }
};

// =====================================================
// Client templates — high net worth individuals
// All net worths in actual dollars
// =====================================================

const CLIENT_TEMPLATES = [
  {
    name: 'Marcus Thompson',
    age: 52,
    career: 'Recently sold cybersecurity startup',
    netWorth: 85000000,
    timeHorizon: '20+ years',
    riskTolerance: 'Moderate',
    blurb: "Marcus sold his cybersecurity company to a Fortune 500 buyer eight months ago for $120 million, netting roughly $85 million after taxes. He's holding cash from the sale plus stock from the acquiring company. Marcus has three children (ages 14, 17, and 22), a home in Austin, and is starting to think about a small venture capital fund. He's not in a rush to deploy capital, but he wants meaningful growth without taking the same all-or-nothing risks his startup years required. He'll need around $15 million liquid in five years for a real estate development project.",
    goals: [
      'Preserve generational wealth for three children',
      'Generate moderate growth (6–8% annually)',
      'Keep $15M accessible in 5 years for real estate project'
    ],
    coachNotes: [
      'He just came from one company — concentration risk is a real concern. Diversify thoughtfully.',
      'The $15M five-year need should sit in cash and short bonds. That\u2019s ~18% of the portfolio.',
      'Long horizon for the remaining ~82% means meaningful growth allocation is appropriate.'
    ],
    liquidityHint: { amount: 15000000, years: 5, label: '$15M needed in 5 years for real estate project' },
    idealAllocation: { stocks: 45, bonds: 20, realEstate: 15, alternatives: 10, cash: 10 }
  },
  {
    name: 'Dr. Aisha Patel',
    age: 45,
    career: 'Vascular surgeon and practice owner',
    netWorth: 14000000,
    timeHorizon: '20–25 years',
    riskTolerance: 'Moderate-Aggressive',
    blurb: "Aisha is a vascular surgeon who co-owns a thriving private practice with three other physicians in Houston. Her wealth has grown steadily over fifteen years through her practice income, equity in two medical office buildings, and disciplined investing. She has two children (8 and 11) and wants their education fully funded — including potential graduate school. She plans to scale back surgical work in her late 50s but stay involved in the practice's business side. She's a methodical decision-maker who values diversification and has been gradually adding international exposure.",
    goals: [
      'Fully fund both children through graduate school',
      'Build a $25M+ retirement portfolio by age 60',
      'Maintain global diversification'
    ],
    coachNotes: [
      'Education funding has known timing — first college bills hit in ~7 years. Plan that liquidity.',
      'Already heavy in real estate via medical office buildings — going overweight here doubles up risk.',
      'High earner who keeps adding capital. Long horizon supports a stocks-heavy growth tilt.'
    ],
    liquidityHint: { amount: 1500000, years: 7, label: '~$1.5M for first college bills in 7 years' },
    idealAllocation: { stocks: 55, bonds: 20, realEstate: 15, alternatives: 5, cash: 5 }
  },
  {
    name: 'Robert Chen',
    age: 71,
    career: 'Retired cardiothoracic surgeon',
    netWorth: 18500000,
    timeHorizon: '15–20 years',
    riskTolerance: 'Conservative',
    blurb: "Robert retired three years ago after a 35-year career as a cardiothoracic surgeon. His wealth comes from a high savings rate during his peak earning years, partnership distributions from his old practice, and conservative investing in index funds and municipal bonds. Robert's wife Linda is also retired. They live primarily off interest, dividends, and required distributions from his retirement accounts, drawing about $400,000 a year. Their priorities now are protecting what they've built, generating reliable income, and leaving substantial gifts to their four grandchildren and a local hospital foundation.",
    goals: [
      'Generate stable annual income of $400K+',
      'Protect principal from major drawdowns',
      'Leave $5M+ to grandchildren and charity'
    ],
    coachNotes: [
      'Drawing $400K/year on $18.5M is a 2.2% withdrawal rate — sustainable, but big drawdowns could hurt income.',
      'Sequence-of-returns risk is real. A bad early year is much worse than a bad late year.',
      'Bonds and dividend-paying assets provide reliable income; stocks here are for keeping pace with inflation.'
    ],
    liquidityHint: { amount: 400000, years: 1, label: '$400K/year withdrawal — keep ~1 year in cash' },
    idealAllocation: { stocks: 30, bonds: 45, realEstate: 10, alternatives: 5, cash: 10 }
  },
  {
    name: 'Elena Vasquez',
    age: 38,
    career: 'Tech executive (Director of Engineering)',
    netWorth: 6500000,
    timeHorizon: '25–30 years',
    riskTolerance: 'Aggressive',
    blurb: "Elena is a Director of Engineering at a publicly traded tech company in the Bay Area. The bulk of her wealth comes from RSU vests over the past decade, with her current package worth roughly $1.2M annually in stock and cash. She's married to a UX designer; they have one child (age 4) and are planning a second. Elena has a heavy concentration in her employer's stock — about 55% of her net worth — and her advisor has been gently pushing her to diversify. She has a long horizon and high earning power, and wants to compound aggressively now while she's young.",
    goals: [
      'Reduce concentration in employer stock',
      'Maximize long-term growth',
      'Build flexibility to step back from work in her 50s'
    ],
    coachNotes: [
      'Already 55% in one tech stock — adding more stocks blindly compounds the existing concentration risk.',
      '25+ year horizon supports an aggressive growth tilt, but diversification matters more than chasing returns.',
      'Real estate and alternatives can provide growth that doesn\u2019t move in lockstep with tech stocks.'
    ],
    liquidityHint: { amount: 200000, years: 1, label: '~$200K cash buffer for life flexibility' },
    idealAllocation: { stocks: 65, bonds: 10, realEstate: 10, alternatives: 10, cash: 5 }
  },
  {
    name: 'James O\u2019Brien',
    age: 74,
    career: 'Family office principal (third-generation)',
    netWorth: 145000000,
    timeHorizon: 'Multi-generational',
    riskTolerance: 'Conservative-Moderate',
    blurb: "James oversees the third-generation O'Brien family office, managing wealth originally built in commercial real estate and shipping in the 1940s. The family has 22 members across three generations who depend on the portfolio for distributions, education trusts, and philanthropic commitments. James personally values capital preservation and steady compounding above all else — the family motto is 'first, do not lose money.' Their portfolio currently includes significant private real estate holdings, a portfolio of public equities managed by an outside firm, and a meaningful allocation to alternatives including private credit and a few private equity commitments.",
    goals: [
      'Preserve capital across generations',
      'Generate $4M+ annually for distributions and philanthropy',
      'Maintain real estate as a core holding'
    ],
    coachNotes: [
      'Multi-generational thinking: avoid permanent capital loss above all else, even at the cost of growth.',
      'Family motto is "first, do not lose money." Aggressive allocations betray that mandate.',
      'Real estate is a legacy holding for the family — keep it as a meaningful slice.'
    ],
    liquidityHint: { amount: 4000000, years: 1, label: '$4M/year distributions — keep ~1 year liquid' },
    idealAllocation: { stocks: 30, bonds: 30, realEstate: 25, alternatives: 10, cash: 5 }
  },
  {
    name: 'Daniel Kim',
    age: 29,
    career: 'Recent inheritor (was middle-school teacher)',
    netWorth: 8200000,
    timeHorizon: '35+ years',
    riskTolerance: 'Moderate (learning)',
    blurb: "Daniel inherited $8.2 million eight months ago when his grandmother passed away. Until then, he was a middle-school science teacher in Portland earning $62,000 a year. He's overwhelmed by the responsibility and has been cautious — most of the money is currently sitting in a high-yield savings account. He doesn't want to quit teaching but is open to working part-time eventually. Daniel wants to learn about investing rather than just hand everything to a manager and check out. He's worried about making a big mistake and wants to start with a sensible, fairly diversified portfolio he can understand.",
    goals: [
      'Learn the basics of long-term investing',
      'Build a sensible diversified portfolio',
      'Preserve flexibility for life decisions'
    ],
    coachNotes: [
      'Long horizon (35+ years) means he can afford meaningful stock exposure — too conservative wastes the runway.',
      'But he\u2019s a beginner. Make the allocation understandable, not clever — simple is better than optimal.',
      'Keep some cash so he doesn\u2019t feel forced into decisions he\u2019s not ready for.'
    ],
    liquidityHint: { amount: 100000, years: 1, label: '~$100K cash buffer for life flexibility' },
    idealAllocation: { stocks: 55, bonds: 25, realEstate: 10, alternatives: 5, cash: 5 }
  },
  {
    name: 'Priya Mehta',
    age: 42,
    career: 'Hedge fund partner',
    netWorth: 32000000,
    timeHorizon: '20+ years',
    riskTolerance: 'Aggressive',
    blurb: "Priya is a partner at a long/short equity hedge fund in New York. She earns substantial annual carry plus a base, and her personal wealth has grown rapidly over the last decade. She's married to an attorney; they have two children (10 and 13) and a vacation home in Vermont. Priya is professionally fluent in markets and has very specific opinions about her personal portfolio — she wants real exposure to growth assets, doesn't want to over-weight bonds, and is interested in private market opportunities her firm doesn't compete with. She views her personal wealth advisor as a sounding board and tax-aware portfolio constructor, not a stock picker.",
    goals: [
      'Maximize after-tax growth',
      'Access private market opportunities',
      'Fund both children through any university they choose'
    ],
    coachNotes: [
      'Sophisticated client — she\u2019ll know if you\u2019re hiding behind generic advice. Be specific.',
      'She actively does NOT want bond-heavy. Going conservative will read as misreading her.',
      'Alternatives access matters to her — overweighting that slice signals you understand her preferences.'
    ],
    liquidityHint: { amount: 1000000, years: 1, label: '~$1M cash buffer' },
    idealAllocation: { stocks: 60, bonds: 10, realEstate: 10, alternatives: 15, cash: 5 }
  },
  {
    name: 'Williams Family Trust',
    age: null,
    career: 'Multi-beneficiary family trust',
    netWorth: 22000000,
    timeHorizon: 'Perpetual',
    riskTolerance: 'Moderate',
    blurb: "The Williams Family Trust was established by Howard Williams in 1998 from the proceeds of selling his medical device business. The trust supports his widow Margaret (age 78), three adult children, and seven grandchildren. Annual distributions of roughly $750,000 cover Margaret's living expenses, education for the grandchildren, and modest support for the children. The trustee is required to balance generating reliable income for current beneficiaries with growing the corpus for future generations. The trust documents specify a moderate risk profile and explicitly prohibit speculation.",
    goals: [
      'Reliable $750K annual distributions',
      'Real growth above inflation',
      'Preserve corpus for future generations'
    ],
    coachNotes: [
      'Trust documents prohibit speculation — going aggressive could be a fiduciary violation.',
      '$750K/year distributions = 3.4% withdrawal. Income stability matters as much as total return.',
      'Perpetual horizon means inflation is the slow-moving enemy. Pure bonds aren\u2019t safe enough long-term.'
    ],
    liquidityHint: { amount: 750000, years: 1, label: '$750K/year distributions — keep ~1 year liquid' },
    idealAllocation: { stocks: 45, bonds: 30, realEstate: 15, alternatives: 5, cash: 5 }
  },
  {
    name: 'Sofia Reyes',
    age: 56,
    career: 'CEO of regional restaurant group',
    netWorth: 11500000,
    timeHorizon: '15–20 years',
    riskTolerance: 'Moderate',
    blurb: "Sofia built a 14-location restaurant group across the Southwest from a single taqueria she opened in 1996. She's beginning to think seriously about succession — her daughter is involved in operations, and she's exploring whether to sell to a private equity firm or transition ownership over time. About 60% of her net worth is currently tied up in the business itself, with the rest in a mix of brokerage accounts and her primary home. Sofia wants to start building real diversification outside the business, prepare for a possible 5-7 year transition out of day-to-day operations, and ensure she has enough outside the business to retire comfortably regardless of what happens to it.",
    goals: [
      'Diversify away from business concentration',
      'Build $5M+ in liquid investments outside the business',
      'Plan for retirement income in her 60s'
    ],
    coachNotes: [
      '60% of net worth in one business is huge concentration — outside portfolio should NOT mirror that risk.',
      'Restaurants are cyclical. Defensive assets (bonds, cash) here hedge against a business downturn.',
      'A possible business sale in 5-7 years means keeping flexibility — don\u2019t lock into illiquid alternatives.'
    ],
    liquidityHint: { amount: 500000, years: 1, label: '~$500K liquidity for transition flexibility' },
    idealAllocation: { stocks: 50, bonds: 25, realEstate: 10, alternatives: 10, cash: 5 }
  },
  {
    name: 'Henry & Vivian Brooks',
    age: 64,
    career: 'Retired (Henry: corporate law; Vivian: nonprofit ED)',
    netWorth: 9800000,
    timeHorizon: '25+ years (joint life expectancy)',
    riskTolerance: 'Moderate-Conservative',
    blurb: "Henry and Vivian retired last year. Henry spent 35 years at a major corporate law firm; Vivian led a children's literacy nonprofit for two decades. They have two adult children and four grandchildren they're close with. Their wealth is well-diversified across retirement accounts, taxable brokerage accounts, and a paid-off home in Connecticut worth roughly $2M. They want to travel extensively for the next 10-15 years while they're healthy, support their grandchildren's education, and eventually leave meaningful gifts to literacy nonprofits. They've been advised by the same firm for 20 years and are open to fresh thinking on their allocation.",
    goals: [
      'Sustain $300K annual lifestyle including travel',
      'Fund grandchildren\'s education (529 contributions)',
      'Leave $2M+ to charitable causes'
    ],
    coachNotes: [
      'Just-retired, healthy, want to travel — prime spending years are NOW. Don\u2019t starve them with too much bonds.',
      '25+ year joint horizon means inflation will erode pure-bond portfolios. Stocks are needed for the long part.',
      '$300K/year on $9.8M is a 3% withdrawal rate — sustainable but leaves no room for big mistakes.'
    ],
    liquidityHint: { amount: 300000, years: 1, label: '$300K/year lifestyle — keep ~1 year liquid' },
    idealAllocation: { stocks: 40, bonds: 35, realEstate: 10, alternatives: 5, cash: 10 }
  },
  {
    name: 'Alexander Petrov',
    age: 48,
    career: 'Real estate developer',
    netWorth: 67000000,
    timeHorizon: '20+ years',
    riskTolerance: 'Aggressive',
    blurb: "Alexander is a commercial real estate developer focused on mixed-use projects in growing Sun Belt cities. About 70% of his $67M net worth is illiquid — held in active development projects, completed buildings, and a small portfolio of long-hold commercial properties. He's looking for an outside portfolio to balance his concentrated real estate exposure with assets that behave differently. He has two children from a previous marriage (ages 16 and 19) and is engaged to be remarried. He's comfortable with risk in markets because his personal wealth is already heavily concentrated in cyclical real estate — he wants the liquid portfolio to be different.",
    goals: [
      'Diversify away from real estate concentration',
      'Generate liquidity outside the property portfolio',
      'Long-term growth in liquid assets'
    ],
    coachNotes: [
      '70% of his net worth is already in real estate — adding more here makes the concentration WORSE, not better.',
      'He explicitly wants assets that behave differently from real estate. Stocks and alternatives diversify; cash sits there.',
      'Liquidity is the point of this portfolio. Keep it liquid — illiquid alternatives defeat the purpose.'
    ],
    liquidityHint: { amount: 5000000, years: 2, label: 'Liquidity is the WHOLE point — don\u2019t lock it up' },
    idealAllocation: { stocks: 60, bonds: 15, realEstate: 0, alternatives: 15, cash: 10 }
  },
  {
    name: 'Catherine Wu',
    age: 35,
    career: 'Private equity vice president',
    netWorth: 4800000,
    timeHorizon: '30+ years',
    riskTolerance: 'Aggressive',
    blurb: "Catherine is a VP at a mid-market private equity firm in Chicago. Her wealth has accumulated quickly over the last seven years through high cash compensation, growing carry interests in her firm's recent funds, and disciplined personal saving. She's single, rents in the West Loop, and has no immediate plans to buy property. Her carry is illiquid and back-loaded; she expects significant payouts in 5-8 years if her funds perform. She wants her liquid portfolio to compound aggressively in the meantime, can stomach significant volatility, and is interested in opportunities her firm wouldn't access (small-cap public equity, international growth).",
    goals: [
      'Maximize long-term compounding',
      'Build liquid wealth alongside illiquid carry',
      'Preserve flexibility for major life decisions in 5-10 years'
    ],
    coachNotes: [
      'Her carry IS the alternatives exposure — adding more alts on top doubles up on illiquid bets.',
      '30+ year horizon plus high earnings = the time for aggressive growth, not safety.',
      'No immediate property need means cash and bonds should be light. Stocks compound; cash does not.'
    ],
    liquidityHint: { amount: 100000, years: 1, label: '~$100K cash buffer is plenty' },
    idealAllocation: { stocks: 70, bonds: 5, realEstate: 10, alternatives: 10, cash: 5 }
  }
];

// =====================================================
// News & global economy events
// Each event hits all asset classes differently
// =====================================================

const NEWS_EVENTS = [
  // ============ Bullish events ============
  {
    id: 'ai_boom',
    headline: 'AI Spending Drives Tech Sector to New Highs',
    body: 'Major technology companies report record quarterly results driven by demand for AI chips and services. Investors pile into tech stocks, lifting broad market indexes.',
    sentiment: 'bullish',
    impact: { stocks: 0.045, bonds: -0.005, realEstate: 0.01, alternatives: 0.025, cash: 0.001 },
    lesson: 'Portfolios with heavy stock exposure benefit most from rallies — but concentration in any one sector also raises risk if the trend reverses.'
  },
  {
    id: 'fed_cut',
    headline: 'Federal Reserve Cuts Interest Rates 25 Basis Points',
    body: 'The Fed cut rates by a quarter point, citing slowing inflation. Bond prices climbed and stocks rallied on the prospect of cheaper borrowing costs across the economy.',
    sentiment: 'bullish',
    impact: { stocks: 0.025, bonds: 0.018, realEstate: 0.022, alternatives: 0.005, cash: -0.001 },
    lesson: 'When rates fall, bond prices rise (existing bonds with higher coupons become more valuable). Real estate also benefits because mortgages get cheaper.'
  },
  {
    id: 'jobs_strong',
    headline: 'Strong Jobs Report Beats Expectations',
    body: 'The economy added 280,000 jobs last month, well above forecasts. Wages grew steadily and unemployment fell. Markets cheered the resilience of the economy.',
    sentiment: 'bullish',
    impact: { stocks: 0.022, bonds: -0.008, realEstate: 0.012, alternatives: 0.005, cash: 0.001 },
    lesson: 'Strong employment is generally good for stocks (consumers spend more) but can hurt bonds (Fed may keep rates higher to prevent overheating).'
  },
  {
    id: 'earnings_beat',
    headline: 'S&P 500 Earnings Beat Across the Board',
    body: 'More than 75% of major companies exceeded analyst expectations this quarter, with strength across consumer goods, financials, and healthcare.',
    sentiment: 'bullish',
    impact: { stocks: 0.032, bonds: 0.005, realEstate: 0.008, alternatives: 0.01, cash: 0.001 },
    lesson: 'Broad earnings strength signals a healthy economy. Diversified stock portfolios capture this kind of widespread gain.'
  },
  {
    id: 'real_estate_boom',
    headline: 'Real Estate Market Heats Up Nationwide',
    body: 'Home prices rose 4.2% this quarter as inventory remained tight and demand picked up. Commercial real estate also showed signs of recovery in major metros.',
    sentiment: 'bullish',
    impact: { stocks: 0.012, bonds: 0.003, realEstate: 0.038, alternatives: 0.012, cash: 0.001 },
    lesson: 'Real estate has its own cycles, often distinct from stocks. Holding both can smooth your portfolio\'s overall returns.'
  },
  {
    id: 'recovery_signals',
    headline: 'Economists Declare Recession Officially Over',
    body: 'Growth indicators turned positive across consumer spending, manufacturing, and corporate investment. The "soft landing" narrative gained traction.',
    sentiment: 'bullish',
    impact: { stocks: 0.04, bonds: 0.005, realEstate: 0.02, alternatives: 0.012, cash: 0.001 },
    lesson: 'Markets often recover before the broader economy. Investors who stayed invested through downturns benefit most from recoveries.'
  },
  {
    id: 'consumer_confidence',
    headline: 'Consumer Confidence Hits Multi-Year High',
    body: 'Surveys show Americans are increasingly optimistic about job security and willing to make large purchases. Retail and travel stocks led the rally.',
    sentiment: 'bullish',
    impact: { stocks: 0.024, bonds: -0.002, realEstate: 0.014, alternatives: 0.005, cash: 0.001 },
    lesson: 'Consumer spending makes up about 70% of the U.S. economy. Confident consumers usually mean higher corporate profits.'
  },
  {
    id: 'biotech_breakthrough',
    headline: 'Major Healthcare Breakthrough Announced',
    body: 'A breakthrough Alzheimer\'s treatment received FDA approval, lifting the entire biotech and healthcare sector. Several large drugmakers hit all-time highs.',
    sentiment: 'bullish',
    impact: { stocks: 0.025, bonds: 0.002, realEstate: 0.008, alternatives: 0.015, cash: 0.001 },
    lesson: 'Sector-specific catalysts can drive broad market gains. Diversified stock funds capture these without needing to predict winners.'
  },

  // ============ Bearish events ============
  {
    id: 'tech_correction',
    headline: 'Tech Stocks Slide on Regulatory Concerns',
    body: 'Major technology companies fell sharply after new antitrust legislation was proposed and several earnings reports disappointed. The Nasdaq fell over 6% for the month.',
    sentiment: 'bearish',
    impact: { stocks: -0.06, bonds: 0.012, realEstate: -0.005, alternatives: 0.008, cash: 0.001 },
    lesson: 'When stocks fall, bonds and certain alternatives often rise — that\'s why diversification matters. Concentrated tech exposure feels great in good times but painful in corrections.'
  },
  {
    id: 'fed_hike',
    headline: 'Federal Reserve Raises Rates 50 Basis Points',
    body: 'Citing persistent inflation, the Fed surprised markets with a half-point rate hike. Bond prices fell, mortgage rates rose, and growth stocks took the hardest hit.',
    sentiment: 'bearish',
    impact: { stocks: -0.035, bonds: -0.025, realEstate: -0.022, alternatives: 0.008, cash: 0.004 },
    lesson: 'Rising rates hurt almost everything — but they boost cash returns and certain alternatives. This is why even conservative investors hold some growth assets for the long run.'
  },
  {
    id: 'banking_crisis',
    headline: 'Regional Bank Failure Rattles Markets',
    body: 'A mid-sized regional bank collapsed after a deposit run, sparking concerns about other lenders. Investors rushed into Treasury bonds and gold as a safe haven.',
    sentiment: 'bearish',
    impact: { stocks: -0.055, bonds: 0.022, realEstate: -0.018, alternatives: 0.018, cash: 0.002 },
    lesson: 'Bonds, especially Treasury bonds, often rally when investors get scared. This "flight to quality" is why bonds belong in most portfolios.'
  },
  {
    id: 'oil_shock',
    headline: 'Oil Prices Spike on Middle East Conflict',
    body: 'A new conflict in the Middle East sent oil prices up 18% in a single week. Energy stocks rose but transportation and consumer stocks fell sharply on inflation fears.',
    sentiment: 'bearish',
    impact: { stocks: -0.028, bonds: -0.012, realEstate: -0.008, alternatives: 0.022, cash: 0.001 },
    lesson: 'Geopolitical shocks usually hurt stocks. Commodities and certain alternatives can hedge against these surprises.'
  },
  {
    id: 'inflation_hot',
    headline: 'Inflation Hotter Than Expected',
    body: 'Consumer prices rose 0.6% last month, well above forecasts. The print revived fears that the Fed would have to keep rates higher for longer.',
    sentiment: 'bearish',
    impact: { stocks: -0.022, bonds: -0.018, realEstate: 0.008, alternatives: 0.015, cash: 0.002 },
    lesson: 'Inflation hurts bond holders most (their fixed payments lose purchasing power). Real assets like real estate and commodities tend to keep pace with prices.'
  },
  {
    id: 'recession_declared',
    headline: 'NBER Officially Declares Recession',
    body: 'Two consecutive quarters of economic contraction triggered the official recession call. Layoffs accelerated and consumer spending pulled back sharply.',
    sentiment: 'bearish',
    impact: { stocks: -0.07, bonds: 0.015, realEstate: -0.025, alternatives: -0.005, cash: 0.002 },
    lesson: 'Recessions hurt risk assets but reward defensive positioning. Investors who panic-sell at the bottom usually miss the recovery rally that follows.'
  },
  {
    id: 'trade_war',
    headline: 'Trade Tensions Escalate Between US and Major Partners',
    body: 'New tariffs were announced on imports from key trading partners, triggering retaliatory measures. Manufacturing and tech stocks fell on supply chain concerns.',
    sentiment: 'bearish',
    impact: { stocks: -0.032, bonds: 0.005, realEstate: -0.008, alternatives: 0.005, cash: 0.001 },
    lesson: 'Trade disputes hurt globally exposed companies most. International diversification can provide some buffer.'
  },
  {
    id: 'credit_widen',
    headline: 'Credit Spreads Widen Sharply',
    body: 'The yield premium on corporate bonds versus Treasuries hit a two-year high as investors demanded more compensation for taking credit risk.',
    sentiment: 'bearish',
    impact: { stocks: -0.025, bonds: -0.008, realEstate: -0.015, alternatives: 0.005, cash: 0.002 },
    lesson: 'Credit risk and equity risk move together in stress. High-quality bonds (Treasuries, top-rated munis) hold up better than corporate debt.'
  },
  {
    id: 'currency_crisis',
    headline: 'Emerging Market Currency Crisis Spreads',
    body: 'Several major emerging market currencies fell over 10% as investors fled to the dollar. Companies with significant international exposure took a hit.',
    sentiment: 'bearish',
    impact: { stocks: -0.025, bonds: 0.008, realEstate: -0.005, alternatives: -0.005, cash: 0.002 },
    lesson: 'Dollar-strength shocks often hit international holdings. Holding some U.S. dollar cash provides flexibility during these moments.'
  },
  {
    id: 'real_estate_decline',
    headline: 'Commercial Real Estate Hits Multi-Year Lows',
    body: 'Office vacancy rates climbed to record highs as remote work persisted. Several major REITs cut dividends and property values fell across major metros.',
    sentiment: 'bearish',
    impact: { stocks: -0.015, bonds: 0.005, realEstate: -0.045, alternatives: 0.002, cash: 0.001 },
    lesson: 'Real estate has its own cycles. Even high-quality properties can fall significantly when fundamentals shift, like the work-from-home trend.'
  },
  {
    id: 'pandemic_concern',
    headline: 'New Health Concern Triggers Volatility',
    body: 'A new viral outbreak in Asia raised fears of supply chain disruption and travel restrictions. Markets fell broadly before partially recovering on news of fast vaccine progress.',
    sentiment: 'bearish',
    impact: { stocks: -0.04, bonds: 0.02, realEstate: -0.018, alternatives: 0.012, cash: 0.001 },
    lesson: 'Unexpected shocks happen — pandemics, natural disasters, geopolitical crises. Holding bonds and cash means you don\'t have to sell stocks at the worst time.'
  },

  // ============ Mixed / neutral events ============
  {
    id: 'quiet_month',
    headline: 'Markets Drift Sideways on Light News',
    body: 'A quiet news cycle and light trading volume meant markets traded in a narrow range all month. Returns were modest but positive across most asset classes.',
    sentiment: 'neutral',
    impact: { stocks: 0.008, bonds: 0.005, realEstate: 0.006, alternatives: 0.005, cash: 0.001 },
    lesson: 'Most months are uneventful. The boring quarters compound just as much as the exciting ones — patience is the underrated investment skill.'
  },
  {
    id: 'fed_hold',
    headline: 'Fed Holds Rates Steady, Signals Patience',
    body: 'The Federal Reserve kept rates unchanged and signaled it would wait for more data before its next move. Markets shrugged and finished the month roughly flat.',
    sentiment: 'neutral',
    impact: { stocks: 0.005, bonds: 0.003, realEstate: 0.005, alternatives: 0.003, cash: 0.001 },
    lesson: 'Markets price in expectations ahead of time. Decisions that are "as expected" rarely move prices much.'
  },
  {
    id: 'mixed_earnings',
    headline: 'Earnings Season Delivers Mixed Results',
    body: 'About half of major companies beat expectations, half missed. Tech and healthcare led; energy and industrials lagged. Investors rotated between sectors.',
    sentiment: 'neutral',
    impact: { stocks: 0.005, bonds: 0.003, realEstate: 0.005, alternatives: 0.005, cash: 0.001 },
    lesson: 'Sector rotation happens constantly. Owning a diversified stock fund means you don\'t need to guess which sector wins next.'
  },
  {
    id: 'election_uncertainty',
    headline: 'Election Year Volatility Picks Up',
    body: 'Polling shifts and policy uncertainty caused day-to-day swings, but markets ended the month roughly where they started.',
    sentiment: 'neutral',
    impact: { stocks: 0.002, bonds: 0.005, realEstate: 0.003, alternatives: 0.008, cash: 0.001 },
    lesson: 'Election outcomes have less long-term market impact than people expect. Long-term investors usually do best by ignoring political headlines.'
  },
  {
    id: 'merger_wave',
    headline: 'M&A Activity Hits Record Levels',
    body: 'Corporate dealmaking surged as low borrowing costs and strong balance sheets fueled acquisitions. Several big mergers were announced.',
    sentiment: 'neutral',
    impact: { stocks: 0.018, bonds: 0.002, realEstate: 0.008, alternatives: 0.025, cash: 0.001 },
    lesson: 'M&A activity often benefits private investments and stockholders of acquired companies. Alternatives funds frequently profit from these waves.'
  },
  {
    id: 'ipo_boom',
    headline: 'IPO Market Surges as New Listings Rally',
    body: 'A wave of high-profile companies went public, with most jumping on their first trading day. The boom revived interest in growth stocks.',
    sentiment: 'neutral',
    impact: { stocks: 0.022, bonds: -0.002, realEstate: 0.005, alternatives: 0.018, cash: 0.001 },
    lesson: 'IPO booms tend to favor growth-oriented portfolios. They also often signal the late stages of a market cycle — something to watch.'
  },
  {
    id: 'crypto_volatility',
    headline: 'Crypto Markets Swing Wildly',
    body: 'Bitcoin and other cryptocurrencies had a volatile month, with sharp swings in both directions. Traditional markets were largely unaffected.',
    sentiment: 'neutral',
    impact: { stocks: 0.005, bonds: 0.003, realEstate: 0.005, alternatives: 0.012, cash: 0.001 },
    lesson: 'Crypto rarely moves traditional markets, but high-volatility alternatives can add small but meaningful gains (and losses) to portfolios.'
  },
  {
    id: 'climate_disruption',
    headline: 'Climate Events Disrupt Global Supply Chains',
    body: 'A severe hurricane season and unusual weather patterns disrupted shipping and agriculture. Some sectors were hurt; commodities and renewables benefited.',
    sentiment: 'neutral',
    impact: { stocks: -0.005, bonds: 0.003, realEstate: -0.008, alternatives: 0.018, cash: 0.001 },
    lesson: 'Real-world events ripple through markets unevenly. Diversification across asset types means at least some of your holdings will benefit.'
  },
  {
    id: 'regulatory_shift',
    headline: 'Major New Regulations Announced',
    body: 'Sweeping new financial regulations were proposed, prompting sector rotation. Some industries faced headwinds; others benefited from clearer rules.',
    sentiment: 'neutral',
    impact: { stocks: -0.005, bonds: 0.005, realEstate: 0.003, alternatives: 0.008, cash: 0.001 },
    lesson: 'Regulatory changes create winners and losers. Broad index funds smooth out the sector-by-sector impact.'
  }
];

// Game configuration
const GAME_CONFIG = {
  totalMonths: 24,           // 2 year engagement
  startingSatisfaction: 50,
  satisfactionWeight: { alignment: 0.6, returns: 0.4 },
  newClientChoices: 3        // present 3 random clients to choose from
};
