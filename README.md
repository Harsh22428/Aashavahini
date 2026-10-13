# Aashavahini Foundation — Website

*Flowing Hope, Uplifting Lives*

Next.js 16 · Tailwind CSS v4 · Supabase (storage) · Resend (email alerts) · Razorpay (phase 2)

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
```

With no Supabase keys set, form submissions and payments are saved to a local folder (your system temp folder, `aashavahini-dev-data`, or `LOCAL_DATA_DIR`) so you can test everything locally. It sits outside the project on purpose: the dev server reloads open pages when files inside the project change.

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

**Photos:** the images currently in `public/images/` are AI-generated illustrations, so `<Photo>` labels them "Representative image". To replace one with a real, consented photo, swap the file (or `src`) and add the `real` prop to drop the label. Story pages still show placeholders until real photos arrive (each placeholder names the photo it expects).

## Going live

1. Create a Supabase project and run `supabase/schema.sql` in its SQL editor.
2. Copy `.env.example` to `.env.local` (or set the variables in Vercel): `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and optionally `RESEND_API_KEY` + `NOTIFY_TO` for email alerts.
3. Deploy to Vercel. In production the site refuses to accept submissions until Supabase is configured, so nothing is silently lost.

## How submissions work

- `POST /api/submit/[form]` validates the data against the same schema as the form, stores it with an ID like `ASV-VOL-7K2QD`, and emails the team.
- Admin review of form submissions happens in the Supabase table editor for now (`submissions.status`: `new → reviewing → approved/contacted`).

## Donations: manual UPI QR payments

1. The donor fills in the donate form → `POST /api/donate` validates it, stores the donation (`status=pending`, `gateway=qr_code`) with the **amount fixed on the server**, and returns a UPI QR (amount pre-filled), a `upi://` link for phones, and a 30-minute window.
2. The donor pays in any UPI app, then submits the **UTR or a screenshot** (or both) → `POST /api/payment/qr/submit`. Screenshots go to a **private** Supabase bucket.
3. The payment window checks `GET /api/payment/qr/[reference]` every 10 s, so the donor sees "verified" or the rejection reason.
4. An admin checks the bank statement at **`/admin/qr-payments`** (Pending / Verified / Rejected, search, CSV export) and clicks **Verify** or **Reject** (with a reason). Verifying emails the donor a confirmation exactly once (retryable if email fails); rejecting emails them the reason. Every action is written to `admin_audit_log`.

Security notes: donors have no accounts, so each payment carries a random token held only by the donor's browser (the database stores its hash). A UTR can back only one active payment (unique index). Admin access is a single password with a signed, httpOnly session cookie.

**Settings** (see `.env.example`): `QR_UPI_ID` (use the Foundation's **business/merchant** UPI ID), `QR_PAYEE_NAME`, optional `QR_IMAGE_URL`, `QR_EXPIRY_MINUTES`, `ADMIN_PASSWORD`, `ADMIN_SESSION_SECRET`. Monthly donors pay the first month by QR; the team arranges the following months.

To add a card/netbanking gateway later (e.g. Razorpay), branch on `gateway` in `src/app/api/donate/route.ts`; the `donations.gateway` column and `payment_activations` table are already gateway-neutral.
