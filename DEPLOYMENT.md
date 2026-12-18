# Anekama Microfinance — Setup & Deployment Guide

This project runs on **Next.js (App Router)**, **Supabase** (Auth + Postgres + RLS), and **Cloudflare Workers** via `@opennextjs/cloudflare`.

## 1. Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and fill in your Supabase project values:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```
   > **Security note:** Use the anon key or the new publishable key (`sb_publishable_...`). Never put a service-role or secret key (`sb_secret_...`) in the app, `.env`, or Worker environment. `NEXT_PUBLIC_*` values are sent to the browser. All access control is enforced by Postgres Row Level Security (`supabase/migrations/20251215000000_init.sql`).
3. Start the dev server:
   ```bash
   npm run dev
   ```

## 2. Supabase Setup & First Admin Promotion

1. Link and push the SQL migration using the Supabase CLI:
   ```bash
   supabase link --project-ref <your-project-ref>
   supabase db push
   ```
2. Register your first user account at `/register` (it receives the default `customer` role via the `on_auth_user_created` trigger).
3. Promote that first user to `admin` once in the **Supabase SQL Editor**:
   ```sql
   update public.profiles
   set role = 'admin'
   where id = (
     select id from auth.users where email = 'admin@anekama.com'
   );
   ```
   After that, sign in at `/login` to open `/admin` and manage staff/customer roles from `/admin/users`.

## 3. Cloudflare Workers Deployment & Secrets

### Secrets
Set the Supabase public runtime environment variables as Cloudflare Worker secrets (and in Cloudflare Workers Builds environment variables for build-time inlining of `NEXT_PUBLIC_*`):

```bash
npx wrangler secret put NEXT_PUBLIC_SUPABASE_URL
npx wrangler secret put NEXT_PUBLIC_SUPABASE_ANON_KEY
```

### Build, Preview, and Manual Deploy
- Build for Cloudflare Workers:
  ```bash
  npx opennextjs-cloudflare build
  ```
- Preview locally with Wrangler:
  ```bash
  npm run preview
  ```
- Deploy manually:
  ```bash
  npm run deploy
  ```

### GitHub + Cloudflare Workers Builds (CI/CD)
1. Push this repository to GitHub.
2. In the **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**, connect the GitHub repository.
3. Configure the build settings:
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx wrangler deploy`
   - **Build / Environment variables:** add `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`.
4. Pushes to `main` deploy to production, and pull requests automatically receive Cloudflare preview URLs.
5. After the first successful deploy, attach the custom domain `anekama.com` (and `www.anekama.com` if needed) under **Worker → Settings → Domains & Routes**.
