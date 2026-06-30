// ============================================================
// Configuración de Supabase (login + sincronización de chats)
// ============================================================
// El "anon key" es PÚBLICA por diseño: no es un secreto. La seguridad
// real la da el Row Level Security (RLS) de la tabla en Supabase, que
// hace que cada usuario solo vea sus propias conversaciones.
//
// Rellena estos 2 valores desde:
//   Supabase → tu proyecto → Project Settings → Data API (o API)
//   - url     = "Project URL"        (p. ej. https://abcdxyz.supabase.co)
//   - anonKey = "anon public" key    (un JWT largo que empieza por eyJ...)
//
// Mientras estén vacíos, la app funciona igual pero SIN login/sync.
// ============================================================
window.SUPABASE_CONFIG = {
  url: '',
  anonKey: ''
};
