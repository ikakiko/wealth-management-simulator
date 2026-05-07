// =====================================================
// Wealth Sim — Storage
// Save slot management via localStorage
// Each slot is an independent game instance
// =====================================================

const STORAGE_KEY = 'wealthSim_slots_v1';
const MAX_SLOTS = 6;

const Storage = {
  getAllSlots() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      console.error('Storage read error', e);
      return {};
    }
  },

  saveAllSlots(slots) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
    } catch (e) {
      console.error('Storage write error', e);
    }
  },

  getSlot(slotId) {
    const all = this.getAllSlots();
    return all[slotId] || null;
  },

  saveSlot(slot) {
    const all = this.getAllSlots();
    slot.lastPlayed = Date.now();
    all[slot.id] = slot;
    this.saveAllSlots(all);
  },

  deleteSlot(slotId) {
    const all = this.getAllSlots();
    delete all[slotId];
    this.saveAllSlots(all);
  },

  createSlot(name, client) {
    const id = 'slot_' + Date.now() + '_' + Math.floor(Math.random() * 10000);
    const slot = {
      id,
      name: name || 'New Career',
      createdAt: Date.now(),
      lastPlayed: Date.now(),
      client: JSON.parse(JSON.stringify(client)),  // deep copy
      currentMonth: 1,
      portfolioValue: client.netWorth,
      initialValue: client.netWorth,
      allocation: { stocks: 50, bonds: 25, realEstate: 10, alternatives: 10, cash: 5 },
      satisfaction: GAME_CONFIG.startingSatisfaction,
      log: [{
        month: 0,
        text: `${client.name} signed on as a client. Initial portfolio: $${(client.netWorth/1e6).toFixed(1)}M.`,
        return: null
      }],
      history: [{ month: 0, value: client.netWorth }],
      lastEvent: null,
      finished: false
    };
    this.saveSlot(slot);
    return slot;
  },

  countSlots() {
    return Object.keys(this.getAllSlots()).length;
  },

  hasRoomForNewSlot() {
    return this.countSlots() < MAX_SLOTS;
  }
};

// Helper: format currency
function fmtMoney(n) {
  if (n >= 1e9) return '$' + (n/1e9).toFixed(2) + 'B';
  if (n >= 1e6) return '$' + (n/1e6).toFixed(2) + 'M';
  if (n >= 1e3) return '$' + (n/1e3).toFixed(0) + 'K';
  return '$' + Math.round(n).toLocaleString();
}

function fmtPct(n) {
  return (n >= 0 ? '+' : '') + n.toFixed(2) + '%';
}

function fmtDate(ts) {
  const d = new Date(ts);
  const now = Date.now();
  const diff = now - ts;
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return d.toLocaleDateString();
}
