# Jose Tech secure workspace setup

The website can run as a browser-only preview, but that mode is not sign-in and does not protect team or product data. The Supabase setup below enables shared product records, verified accounts, and database-enforced access.

## 1. Create the Supabase project

1. Create a Supabase project and keep its database password in a password manager.
2. Install the Supabase CLI, then link this folder to the project.
3. Apply the database migration with `supabase db push`. It creates the team profiles, product table, access policies, and the five showcase records.
4. In Supabase Auth settings, turn off public sign-ups, require email confirmation, set the minimum password length to at least 12, and add the production website URL (including `/#/workspace`) to the allowed redirect URLs.
5. In **Project Settings → API**, copy the project URL and publishable/anon key into `auth-config.js`. These browser values are public; database policies are what protect data.

Do not put the database password, service-role key, or Twilio credentials in `auth-config.js`, `index.html`, or any other browser file.

## 2. Configure email confirmation

Supabase Auth sends account-confirmation and invitation emails. For production delivery, configure custom SMTP in the Supabase Auth SMTP settings using a verified sending domain in Resend. Set a clear sender such as `Jose Tech <accounts@your-domain>` and use the SMTP credentials from Resend. Add the website URL to the Supabase redirect allow-list and update the confirmation and invitation email templates to explain the next step in plain language.

Create the first account by sending an invitation to the owner’s email from **Authentication → Users** in the Supabase dashboard. After the owner accepts the invitation and verifies their WhatsApp number, promote that account once in the Supabase SQL editor:

```sql
update public.profiles
set role = 'owner'
where email = 'the-owner-email@example.com';
```

Only the project owner should run this bootstrap query. Afterward, invite the rest of the team from **People & roles**. The first owner is protected from removal or role changes.

## 3. Configure WhatsApp codes

1. Create a Twilio Verify service and enable its WhatsApp channel.
2. Complete WhatsApp Business sender setup and confirm that the sender and delivery countries you need (including Kenya) are approved for your account.
3. Set the server-only function secrets, then deploy the two authenticated functions:

```sh
supabase secrets set TWILIO_API_KEY_SID=your-api-key-sid
supabase secrets set TWILIO_API_KEY_SECRET=your-api-key-secret
supabase secrets set TWILIO_VERIFY_SERVICE_SID=your-verify-service-sid
supabase secrets set SITE_URL=https://your-domain.example
supabase functions deploy whatsapp-verification
supabase functions deploy manage-team-member
```

Supabase supplies its project URL and server keys to deployed functions. Never copy `SUPABASE_SERVICE_ROLE_KEY` into the website. The WhatsApp function accepts only the signed-in user's request, limits code requests to three per 15 minutes per account, and records a verified number only after Twilio approves the code. Also configure Verify service rate limits in Twilio.

## 4. Roles and data access

- **Owner:** full control, including appointing managers.
- **Admin:** manage products and invite or remove editors/viewers.
- **Editor:** add and update products.
- **Viewer:** view products only.

Postgres Row Level Security enforces these limits even if someone changes the page or sends requests directly. The browser role display is not an authorization check. Profiles are created as viewers; only the initial bootstrap and protected server-side team function can grant higher access.

## Local preview

Until `auth-config.js` contains a project URL and public anon key, the workspace stays in clearly labeled browser-only preview mode. It does not send local preview records to Supabase. Run the Vite development server (rather than opening the file directly) to test Supabase redirects and email links:

```sh
npm install
npm run dev
```

## Build and deploy the PWA

The public app is a Vue 3 single-page PWA built with Vite. Create the production bundle with `npm run build` and deploy the generated `dist/` directory. Vite includes the secure workspace scripts and public PWA assets in that output; the old standalone HTML is retained only as a migration reference and is not part of the production bundle.

Production must use HTTPS for installation and offline support; `localhost` is allowed for development. The generated service worker caches the app shell and home route, then caches other same-origin routes as they are visited. Project photography, external project links, WhatsApp, and Supabase features still need an internet connection. The service-worker cache version is derived from the build output.

## Provider references

- [Supabase custom SMTP setup](https://supabase.com/docs/guides/auth/auth-smtp)
- [Resend SMTP with Supabase](https://resend.com/docs/send-with-supabase-smtp)
- [Twilio Verify WhatsApp](https://www.twilio.com/docs/verify/whatsapp)
