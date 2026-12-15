---
name: Next Cloudflare Supabase
overview: Rebuild the Anekama static site as a Next.js app on Cloudflare, and add Supabase so customers can register and submit loan applications, staff can review them, and admins get a dashboard for pipeline stats, review, and roles.
todos:
  - id: scaffold
    content: Scaffold Next.js App Router with OpenNext Cloudflare, shared layout, and public image folder
    status: in_progress
  - id: pages
    content: Rebuild marketing pages, calculator, contact confirmation, SEO, and old .html redirects
    status: pending
  - id: schema
    content: Add Supabase migrations for profiles, loan applications, signup trigger, and RLS
    status: pending
  - id: auth
    content: Add register, login, session middleware, and role-based routing
    status: pending
  - id: applications
    content: Add customer apply and account pages, a staff review queue, and an admin dashboard with pipeline stats, review, and role management
    status: pending
  - id: deploy
    content: Add Wrangler and OpenNext config, document Worker secrets, and wire Cloudflare deploys
    status: pending
isProject: false
---

# Next.js on Cloudflare with Supabase

Rebuild [index.html](index.html) and the other marketing pages as a Next.js App Router app, deploy it with OpenNext on Cloudflare Workers, and add Supabase Auth plus a loan-application workflow. Customers register and apply. Staff review applications. Admins land on a dashboard with pipeline stats, the review queue, and role management. The contact and newsletter forms stay client-side confirmations and are not stored.

The homepage in [index.html](index.html) is the visual source of truth (green, gold, Bricolage Grotesque, Public Sans). The other HTML files repeat their own markup and CSS, and [styles.css](styles.css) is not linked by any page. Every route will share one layout taken from the homepage. The nav already points at `staff-login.html`, which does not exist; that link becomes sign-in.

```mermaid
flowchart LR
  visitor[Visitor] --> site[Next.js on Cloudflare]
  customer[Customer] --> site
  staff[Staff] --> site
  admin[Admin dashboard] --> site
  site --> supabase[Supabase Auth and Postgres]
  supabase --> rls[Row level security]
```

## Public site

Scaffold Next.js in this folder with the App Router, TypeScript, and `@opennextjs/cloudflare`. Move [img](img) to `public/img`. Replace the Font Awesome and Animate.css CDNs with `next/font` and a small icon set.

Routes, matching today’s pages:

- `/` home, including the hero slider and testimonial rotator as client components
- `/about`, `/services`, `/team`, `/gallery`, `/blog`, `/contact`, `/calculator`
- Shared header, footer, and WhatsApp link (`https://wa.me/+256777892131`)
- Page copy and repeated lists (services, team, gallery, blog) live in typed data files so the layout is not copied per page
- Loan calculator stays in the browser and keeps the current flat-rate math from [calculator.html](calculator.html): total interest = amount × (rate / 100) × term, monthly payment = (amount + interest) / term
- Contact form validates in the browser and shows a thank-you state. It does not call Supabase

SEO from the homepage moves to the Metadata API: title, description, canonical `https://anekama.com`, Open Graph image, and the existing Google site verification tag. Add `app/sitemap.ts`, `app/robots.ts`, and redirects from the old `/*.html` URLs to the clean routes.

## Supabase

SQL migrations in `supabase/migrations`, applied with the Supabase CLI. No service-role key in the app. The browser and server use the anon key and the signed-in user’s session (`@supabase/ssr` cookies). Authorization is row-level security, not hidden UI.

Tables:

- `profiles`: `id` references `auth.users`, `full_name`, `phone`, `role` (`customer`, `staff`, `admin`)
- `loan_applications`: owner `user_id`, snapshot of name, email, and phone, `loan_type` (`personal`, `business`, `emergency`), `amount`, `term_months`, `purpose`, `status` (`submitted`, `in_review`, `approved`, `declined`), timestamps

A trigger on signup inserts a `customer` profile. Users cannot set their own role. A `security definer` helper reads the caller’s role so policies do not recurse.

Policies:

- Customer: insert and read only their own applications. No status changes
- Staff and admin: read every application and update `status` only
- Admin: read profiles and change `role`. Staff cannot

Env vars, set locally and as Cloudflare Worker secrets: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`.

## Signed-in product

- `/register` and `/login` with email and password. After login, customers go to `/account`, staff go to `/staff`, and admins go to `/admin`
- `/apply` requires a customer session. Fields match the three loan types already on the services page. Submitting inserts one row and returns the customer to `/account`
- `/account` lists that customer’s applications and statuses
- `/staff` is a review queue only. Staff can read every application and set `status`. They cannot open `/admin`
- `middleware.ts` refreshes the session and blocks `/apply`, `/account`, `/staff`, and `/admin` when signed out. Server layouts check the role again. A customer opening `/staff` or `/admin` is sent to `/account`. Staff opening `/admin` are sent to `/staff`

## Admin dashboard

`/admin` is an admin-only area with the same green and gold visual system as the public site, and its own sidebar. It uses the existing profiles and applications tables. Counts come from rows the admin can already read.

- Overview: cards for applications in each status, counts by loan type, count of customers and staff, and the sum of requested amounts still in `submitted` or `in_review`
- Recent applications: the latest rows, with status, type, amount, and applicant name, linking to the review queue
- `/admin/applications`: the same status-update queue staff use
- `/admin/users`: every profile, with a control to set `role` to customer, staff, or admin

The first admin is promoted once in the Supabase SQL editor after the first signup. The app does not ship a secret bootstrap password.

## Deploy

- `wrangler.jsonc` and `open-next.config.ts` for the OpenNext Cloudflare adapter, with the Node.js compatibility flag
- Scripts: dev, `opennextjs-cloudflare build`, preview, and deploy
- GitHub repository connected to Cloudflare Workers Builds so pushes to the main branch deploy and pull requests get preview URLs
- Production domain `anekama.com` attached in Cloudflare after the first successful deploy
- `next/image` uses the default optimizer only if the OpenNext build supports it here; otherwise images are served directly from `public/img` so the Worker does not depend on a paid image resize service
