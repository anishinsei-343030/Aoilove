import { getOwnerSupabase } from '@/lib/supabase'

let lastReport = 0

export async function reportDiagnostic(kind: string, note: string): Promise<void> {
  const now = Date.now()
  if (now - lastReport < 10000) return
  lastReport = now
  try {
    const supabase = await getOwnerSupabase()
    await supabase.from('diagnostics').insert({
      kind: kind.slice(0, 64),
      note: note.slice(0, 1000),
      sw: 'page',
    })
  } catch {
    // silent — diagnostics must never disturb the site
  }
}
