export const local = {
  get(k, d) { try { const v = localStorage.getItem(`eeloka_${k}`); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(`eeloka_${k}`, JSON.stringify(v)); } catch { /* storage full or blocked */ } },
};
