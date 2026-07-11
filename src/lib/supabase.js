import { createClient } from '@supabase/supabase-js'

const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY

export const supabase = url && key ? createClient(url, key) : null

export async function submitInquiry(payload) {
  if (!supabase) throw new Error('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.')
  const { error } = await supabase.from('corporate_inquiries').insert(payload)
  if (error) throw error
  // Deploy an Edge Function named notify-sales to email sales@theprofessionalcomputers.com.
  const { error: functionError } = await supabase.functions.invoke('notify-sales', { body: payload })
  if (functionError) console.warn('Inquiry saved, but the sales notification could not be sent.', functionError)
}
