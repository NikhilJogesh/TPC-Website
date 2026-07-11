import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

const recipient = 'theprofessionalcomputers@gmail.com'

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders })
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405)

  try {
    const body = await request.json()
    const inquiry = {
      company_name: String(body.company_name ?? '').trim(),
      work_email: String(body.work_email ?? '').trim(),
      phone: String(body.phone ?? '').trim(),
      unit_scale: Number(body.unit_scale),
    }

    if (!inquiry.company_name || !inquiry.work_email || !inquiry.phone ||
      !Number.isInteger(inquiry.unit_scale) || inquiry.unit_scale < 0 || inquiry.unit_scale > 300) {
      return json({ error: 'Please provide valid enquiry details.' }, 400)
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '',
    )
    const { error: databaseError } = await supabase.from('corporate_inquiries').insert(inquiry)
    if (databaseError) throw databaseError

    const resendKey = Deno.env.get('RESEND_API_KEY')
    const sender = Deno.env.get('NOTIFICATION_FROM_EMAIL')
    if (!resendKey || !sender) throw new Error('Email notification is not configured.')

    const emailResponse = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${resendKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: sender,
        to: [recipient],
        reply_to: inquiry.work_email,
        subject: `New corporate enquiry from ${inquiry.company_name}`,
        text: `A new corporate enquiry was received.\n\nCompany: ${inquiry.company_name}\nEmail: ${inquiry.work_email}\nPhone: ${inquiry.phone}\nInfrastructure scale: ${inquiry.unit_scale === 300 ? '300+ units' : `${inquiry.unit_scale} units`}`,
      }),
    })
    if (!emailResponse.ok) throw new Error(`Email delivery failed: ${await emailResponse.text()}`)

    return json({ ok: true })
  } catch (error) {
    console.error(error)
    return json({ error: 'We could not submit your enquiry. Please try again.' }, 500)
  }
})

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  })
}
