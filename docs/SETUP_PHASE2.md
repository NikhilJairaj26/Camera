# Phase 2 setup: accounts and environment variables

Everything here is on a free tier or in test mode. Nothing needs a card except Razorpay going live, which is not part of Phase 2. Dashboard labels move around now and then; if a button has a slightly different name, look for the nearest match.

Never paste secrets into chat, commits or screenshots. They go into Vercel (Settings > Environment Variables) and, for local work, into `.env.local`, which git ignores.

## Summary

| Variable | Needed from | Where it comes from | Secret |
| --- | --- | --- | --- |
| `DATABASE_URL` | P2-M1 | Neon (pooled connection string) | yes |
| `DATABASE_URL_UNPOOLED` | P2-M1 | Neon (direct connection, used for migrations) | yes |
| `REPO` | P2-M1 | you: `mock` (default) or `db` | no |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | P2-M2 | you: the first owner account, seeded once | password: yes |
| `BLOB_READ_WRITE_TOKEN` | P2-M4 | Vercel Blob store | yes |
| `RAZORPAY_KEY_ID` | P2-M5 | Razorpay test mode API key | no (public id) |
| `RAZORPAY_KEY_SECRET` | P2-M5 | Razorpay test mode API key | yes |
| `RAZORPAY_WEBHOOK_SECRET` | P2-M5 | you choose it when creating the webhook | yes |

## 1. Neon Postgres (P2-M1)

Easiest path: create it through Vercel so the variables are added to the project automatically.

1. Open https://vercel.com/dashboard and click the **camera-store-prototype** project.
2. Click the **Storage** tab, then **Create Database** (or **Connect Database**).
3. Choose **Neon** (Serverless Postgres) and click **Continue**.
4. Accept the Neon terms if asked. Pick the **Free** plan. Do not pick a paid plan.
5. Region: **Singapore (aws-ap-southeast-1)**, the closest to India. Name it `camera-store`.
6. Click **Create**. On the next screen, connect it to the project for **Development**, **Preview** and **Production**, with the default prefix (no custom prefix), and click **Connect**.
7. Vercel now has `DATABASE_URL`, `DATABASE_URL_UNPOOLED` and a few other `PG*` variables. Check under **Settings > Environment Variables**.
8. Pull them for local work: in the project folder run `vercel env pull .env.local`.

Then tell me "Neon is connected". I run the migrations and the seed myself (`npm run db:migrate`, `npm run db:seed`). I switch the preview deployment to `REPO=db` first, and production only when you say so.

Alternative without Vercel: sign up at https://neon.tech, create a project (Free, Singapore), open **Connection Details**, copy the **pooled** string into `DATABASE_URL` and the **direct** string into `DATABASE_URL_UNPOOLED`, and add both in Vercel > Settings > Environment Variables for all three environments.

## 2. First admin account (P2-M2)

Choose an email and a strong password (16+ characters). Add them in Vercel > Settings > Environment Variables as `ADMIN_EMAIL` and `ADMIN_PASSWORD` (Production and Preview), and in `.env.local`. They are used once to seed the owner; afterwards change the password from the admin and remove `ADMIN_PASSWORD`.

## 3. Vercel Blob (P2-M4)

1. Vercel dashboard > **camera-store-prototype** > **Storage** > **Create Database** > **Blob** > **Continue**.
2. Name it `camera-store-media`, click **Create**, connect it to all three environments.
3. That adds `BLOB_READ_WRITE_TOKEN`. Run `vercel env pull .env.local` again.

The Hobby plan includes a free Blob allowance. Uploads are capped in code (images 15 MB, `.glb` 3 MB).

## 4. Razorpay test mode (P2-M5)

1. Sign up at https://dashboard.razorpay.com/signup (business details can be filled in later; test mode works without KYC).
2. In the top bar, switch the mode toggle to **Test Mode**.
3. Go to **Account & Settings > API Keys** (sometimes under **Settings > API Keys**) and click **Generate Test Key**.
4. Copy the **Key Id** (`rzp_test_...`) and the **Key Secret** (shown once). Put them in Vercel as `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` (Preview and Development only for now), and in `.env.local`.
5. Webhook (I'll ask for this once the endpoint exists in P2-M5): **Settings > Webhooks > Add New Webhook**, URL `https://<preview-url>/api/razorpay/webhook`, events `payment.captured` and `payment.failed`, and a secret you invent. Save that secret as `RAZORPAY_WEBHOOK_SECRET`.

Test cards and UPI IDs for checkout are listed in the Razorpay test-mode docs; nothing is charged.

## 5. Email (later)

Email notifications are a `TODO(owner)` in P2-M5: pick a provider (Resend, Postmark, Amazon SES) when the client decides on a sending domain. WhatsApp reply links work without any account.

## What I need from you, in one batch

- Step 1 done (Neon connected to the Vercel project), or the two connection strings added by hand.
- `ADMIN_EMAIL` and `ADMIN_PASSWORD` set (step 2).
- Step 3 and step 4 can wait until P2-M4 and P2-M5.
