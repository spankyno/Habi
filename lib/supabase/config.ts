/** Supabase es opcional hasta completar la configuración (fase 3):
 *  sin estas variables la app funciona como en la fase 2, sin cuentas. */
export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const supabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
