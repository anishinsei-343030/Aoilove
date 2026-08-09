import { supabase } from '@/lib/supabase'

let lastReport = 0

export async function reportDiagnostic(kind: string, note: string): Promise<void> {
  if (!supabase) return
  const now = Date.now()
  if (now - lastReport < 10000) return
  lastReport = now
  try {
    await supabase.from('diagnostics').insert({ kind, note, sw: 'page' })
  } catch {
    // silent — diagnostics must never disturb the site
  }
}