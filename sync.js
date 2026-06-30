// ============================================================
// Cliente mínimo de Supabase (Auth + REST) usando fetch.
// Sin SDK → sin dependencias, no rompe el modo offline.
// Expone window.SB con: login, signup, logout y CRUD de conversaciones.
// La seguridad por usuario la garantiza el RLS de la tabla.
// ============================================================
'use strict';
(function () {
  const SS_KEY = 'mac.sb.session';

  const cfg = () => window.SUPABASE_CONFIG || { url: '', anonKey: '' };
  const enabled = () => !!(cfg().url && cfg().anonKey);
  const base = () => cfg().url.replace(/\/$/, '');
  const baseHeaders = () => ({ apikey: cfg().anonKey, 'Content-Type': 'application/json' });

  const getSession = () => { try { return JSON.parse(localStorage.getItem(SS_KEY)); } catch { return null; } };
  const setSession = (s) => localStorage.setItem(SS_KEY, JSON.stringify(s));
  const clearSession = () => localStorage.removeItem(SS_KEY);

  function sessionFrom(d) {
    return {
      access_token: d.access_token,
      refresh_token: d.refresh_token,
      expires_at: d.expires_at || (Math.floor(Date.now() / 1000) + (d.expires_in || 3600)),
      user: d.user ? { id: d.user.id, email: d.user.email } : (getSession()?.user || null)
    };
  }

  async function refresh(refresh_token) {
    const res = await fetch(base() + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST', headers: baseHeaders(), body: JSON.stringify({ refresh_token })
    });
    if (!res.ok) { clearSession(); throw new Error('Sesión expirada. Vuelve a iniciar sesión.'); }
    const s = sessionFrom(await res.json());
    setSession(s);
    return s;
  }

  async function authFetch(path, opts = {}) {
    let s = getSession();
    if (!s) throw new Error('No has iniciado sesión.');
    const now = Math.floor(Date.now() / 1000);
    if (s.expires_at && s.expires_at - now < 60) s = await refresh(s.refresh_token);
    const doFetch = (sess) => fetch(base() + path, Object.assign({}, opts, {
      headers: Object.assign({}, baseHeaders(), opts.headers || {}, { Authorization: 'Bearer ' + sess.access_token })
    }));
    let res = await doFetch(s);
    if (res.status === 401) { s = await refresh(s.refresh_token); res = await doFetch(s); }
    return res;
  }

  async function signUp(email, password) {
    const res = await fetch(base() + '/auth/v1/signup', {
      method: 'POST', headers: baseHeaders(), body: JSON.stringify({ email, password })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.msg || d.error_description || d.message || 'No se pudo crear la cuenta.');
    if (d.access_token) { const s = sessionFrom(d); setSession(s); return { session: s }; }
    return { needsConfirm: true }; // el proyecto exige confirmar email
  }

  async function signIn(email, password) {
    const res = await fetch(base() + '/auth/v1/token?grant_type=password', {
      method: 'POST', headers: baseHeaders(), body: JSON.stringify({ email, password })
    });
    const d = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(d.error_description || d.msg || d.message || 'Email o contraseña incorrectos.');
    const s = sessionFrom(d); setSession(s); return { session: s };
  }

  const signOut = () => clearSession();
  const currentUser = () => getSession()?.user || null;

  async function listConversations() {
    const res = await authFetch('/rest/v1/conversations?select=id,title,messages,updated_at&order=updated_at.desc', { method: 'GET' });
    if (!res.ok) throw new Error('No se pudieron cargar las conversaciones (' + res.status + ').');
    return res.json();
  }

  async function upsertConversation(conv) {
    const row = {
      id: conv.id,
      title: conv.title || 'Conversación',
      messages: conv.messages || [],
      updated_at: conv.updated_at || new Date().toISOString()
    };
    const res = await authFetch('/rest/v1/conversations', {
      method: 'POST',
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify(row)
    });
    if (!res.ok && res.status !== 409) {
      const t = await res.text().catch(() => '');
      throw new Error('Error al sincronizar: ' + t.slice(0, 140));
    }
  }

  async function deleteConversation(id) {
    const res = await authFetch('/rest/v1/conversations?id=eq.' + encodeURIComponent(id), {
      method: 'DELETE', headers: { Prefer: 'return=minimal' }
    });
    if (!res.ok) throw new Error('No se pudo borrar en la nube (' + res.status + ').');
  }

  window.SB = {
    enabled, getSession, currentUser,
    signUp, signIn, signOut,
    listConversations, upsertConversation, deleteConversation
  };
})();
