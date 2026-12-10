import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { ensureSeed } from '../services/demoData.js';
import { readCollection, writeCollection, removeCollection, nextId } from '../services/storage.js';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [data, setData] = useState(() => ensureSeed());
  const [user, setUser] = useState(() => readCollection('currentUser', null));
  const [toasts, setToasts] = useState([]);

  // Keep the in-memory state and localStorage in sync.
  const save = useCallback((key, value) => {
    writeCollection(key, value);
    setData((prev) => ({ ...prev, [key]: value }));
  }, []);

  useEffect(() => {
    if (user) writeCollection('currentUser', user);
    else removeCollection('currentUser');
  }, [user]);

  const toast = useCallback((message, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, message, type }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), 3200);
  }, []);

  const logAudit = useCallback(
    (action, detail = '') => {
      const log = readCollection('auditLog', []);
      const entry = {
        id: nextId(log),
        date: new Date().toISOString(),
        user: user ? user.name : 'System',
        action,
        detail,
      };
      const updated = [entry, ...log].slice(0, 500);
      save('auditLog', updated);
    },
    [user, save]
  );

  const login = useCallback((email, password) => {
    const found = readCollection('users', []).find(
      (u) => u.email.toLowerCase() === email.trim().toLowerCase() && u.password === password && u.active
    );
    if (!found) return { ok: false, message: 'Invalid email or password.' };
    const session = { id: found.id, name: found.name, email: found.email, role: found.role };
    setUser(session);
    return { ok: true };
  }, []);

  const logout = useCallback(() => setUser(null), []);

  const value = useMemo(
    () => ({ ...data, user, login, logout, save, toast, toasts, logAudit, setToasts }),
    [data, user, login, logout, save, toast, toasts, logAudit]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}