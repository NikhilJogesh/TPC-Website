# Corporate enquiry email notification

This Edge Function stores the enquiry in `corporate_inquiries` and emails each new enquiry to `theprofessionalcomputers@gmail.com` via Resend.

Before deploying, verify a sending domain in Resend, then set these Supabase secrets:

```sh
supabase secrets set RESEND_API_KEY=re_xxx
supabase secrets set NOTIFICATION_FROM_EMAIL='The Professional Computers <enquiries@your-verified-domain.com>'
```

Deploy the function:

```sh
supabase functions deploy notify-sales
```

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to deployed Supabase Edge Functions automatically. Do not expose the Resend API key or service-role key in the Vite application.
