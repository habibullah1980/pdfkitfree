# Setting up Paddle

Payments stay off ("Not on sale yet" on `/pricing`) until all six `PADDLE_*` variables are set.
The Super Admin page, under Subscriptions, shows whether payments are off, in test mode or live, and what is missing.

## 1. Test first, in the Paddle sandbox

Use https://sandbox-vendors.paddle.com. Nothing here costs money.

1. **Catalog > Products:** create a product named `PDFKitFree Pro`, then add two recurring prices to it, in USD:
   - 4.99, billed every 1 month
   - 39.99, billed every 1 year

   The amounts must match `src/lib/plans.ts`, otherwise checkout refuses to open. Set no trial. Copy both IDs (`pri_...`).
2. **Checkout > Checkout settings:** set the default payment link to `<preview address>/pricing`. Paddle refuses payments without it.
3. **My account > Settings > Authentication:**
   - Create an API key with write access to transactions, subscriptions and customer portal sessions, and read access to subscriptions and transactions. Keys expire (90 days by default), so choose the longest period and note the date.
   - Create a client-side token.
4. **Events > Notifications:** create a destination of type URL.
   - Address: `<preview address>/api/billing/webhook?x-vercel-protection-bypass=<secret>`. Previews are locked, and the secret comes from Vercel > pdfkitfree > Settings > Deployment Protection > Protection Bypass for Automation.
   - Events: all `subscription.*` events, `transaction.completed`, `adjustment.created`, `adjustment.updated`.
   - Copy the secret key (`pdl_ntfset_...`).
5. **Vercel > pdfkitfree > Settings > Environment Variables:** add these for **Preview only**:

   | Name | Value |
   | --- | --- |
   | `PADDLE_ENV` | `sandbox` |
   | `PADDLE_API_KEY` | starts with `pdl_sdbx_apikey_` |
   | `PADDLE_CLIENT_TOKEN` | starts with `test_` |
   | `PADDLE_WEBHOOK_SECRET` | starts with `pdl_ntfset_` |
   | `PADDLE_PRICE_PRO_MONTHLY` | the monthly `pri_...` |
   | `PADDLE_PRICE_PRO_YEARLY` | the yearly `pri_...` |
   | `DATABASE_URL` | the address of a **separate, empty Neon project, never the production one** |

   `DATABASE_URL` is needed because previews have no database of their own, so nobody can log in there.
6. Redeploy the preview, sign up on it, and buy Pro with card `4242 4242 4242 4242`, any name, any future date and any CVC. Card `4000 0000 0000 0002` is declined.
7. Check that Pro turns on, that Settings > Billing shows it, that Cancel works, and that a refund in Paddle shows in the admin page.

## 2. Go live

1. Put the name on the Paddle account in `LEGAL_OWNER_NAME` in `src/lib/legal.ts`. It must be identical.
2. After the site is deployed, send `www.pdfkitfree.online` for approval in the live Paddle account (My account > Settings > Website approval). Paddle checks `/pricing`, `/terms`, `/refund-policy` and `/privacy`.
3. Add payout details in Paddle.
4. Repeat steps 1 to 5 above in the live account, with `https://www.pdfkitfree.online/pricing` and `https://www.pdfkitfree.online/api/billing/webhook` (no bypass part), and add the variables for **Production only** with `PADDLE_ENV=live`. Leave `DATABASE_URL` alone.

Test mode is refused on the production website even if the variables are set there by mistake.

## Running it

- **Refunds:** approve them in Paddle. A refund returns the money but does not end the plan, so cancel the subscription in Paddle too.
- **Price changes:** make a new price in Paddle, then change `src/lib/plans.ts` and the variable together.
