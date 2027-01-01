CC.history = {
  key: 'cryptoclassic-history',
  all() { try { return JSON.parse(localStorage.getItem(this.key)) || []; } catch { return []; } },
  add(item) {
    try { localStorage.setItem(this.key, JSON.stringify([item, ...this.all()].slice(0, 50))); } catch {}
  },
  clear() { try { localStorage.removeItem(this.key); } catch {} }
};
