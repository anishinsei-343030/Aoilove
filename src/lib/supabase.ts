import { createClient } from '@supabase/supabase-js'
import { supabasePublishableKey, supabaseUrl } from '@/lib/config'

export const supabase = createClient(supabaseUrl, supabasePublishableKey)