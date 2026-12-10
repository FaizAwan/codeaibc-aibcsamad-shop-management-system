// Browser localStorage data layer (demo/preview mode).
// Every collection is stored under the "shopnexa:" namespace.

const NS = 'shopnexa:';

export function readCollection(key, fallback = []) {
  try {
    const raw = localStorage.getItem(NS + key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeCollection(key, value) {
  localStorage.setItem(NS + key, JSON.stringify(value));
}

export function removeCollection(key) {
  localStorage.removeItem(NS + key);
}

export function nextId(list) {
  return list.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
}