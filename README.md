# Aashavahini Foundation — Website

*Flowing Hope, Uplifting Lives*

Next.js 16 · Tailwind CSS v4 · Supabase (storage) · Resend (email alerts) · Razorpay (phase 2)

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

With no keys set, form submissions are saved to `data/*.jsonl` so you can test everything locally.

## Where to edit things

| What | File |
|---|---|
| Contact details, nav, tagline | `src/content/site.ts` |
| Program text (Jeevan Dhara, Swasth Saathi, Shiksha Har Ghar) | `src/content/programs.ts` |
| Stories of Hope | `src/content/stories.ts` (fill `body` once consent is recorded) |
| Get Involved cards and Sponsor-a-Need items and amounts | `src/content/involve.ts` |
| Every form's fields, options and thank-you text | `src/content/forms.ts` |
| Impact numbers (only verified ones) | `metrics` in `src/app/impact/page.tsx` |
| Brand colours and fonts | `src/app/globals.css` |

**Photos:** put real, consented photos in `public/images/` and pass `src="/images/…"` to the `<Photo>` component where a placeholder currently appears (each placeholder names the photo it expects).

## Going live

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` (or set the variables in Vercel): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally `RESEND_API_KEY` + `NOTIFY_TO` for email alerts.
3. Deploy to Vercel. In production the site refuses to accept submissions until Supabase is configured, so nothing is silently lost.

## How submissions work

- `POST /api/submit/[form]` validates the data against the same schema as the form, stores it with an ID like `ASV-VOL-7K2QD`, and emails the team.
- `POST /api/donate` records the pledge as `pending_payment`. **Razorpay is not connected yet**: the thank-you page tells donors the team will contact them to complete payment. To connect it, create the Razorpay order/subscription in this route, open Checkout in `DonateForm.tsx`, and mark the donation `paid` from a verified webhook.
- Admin review happens in the Supabase table editor for now (the `status` column: `new → reviewing → approved/contacted`).
