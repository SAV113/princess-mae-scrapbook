# Live Photo & Message Saving With Supabase + Netlify

Follow these quick steps once so uploads on your live Netlify site save for **both you and Princess Mae across every device**:

## 1. Create a Free Supabase Project
1. Sign in at [supabase.com](https://supabase.com) and click **New Project**.
2. Once ready, open **SQL Editor → New Query**, paste the full contents of [`supabase/schema.sql`](supabase/schema.sql), and click **Run**.
   - This creates the `scrapbook_state` table and the public `scrapbook-photos` storage bucket with permissions.

## 2. Copy Your Project URL & Key
1. In Supabase, go to **Project Settings → API** (or **Data API / API Keys**).
2. Copy:
   - **Project URL** (`https://xxxxx.supabase.co`)
   - **anon / publishable key**

## 3. Add Keys to `.env` (and Netlify)
1. Copy `.env.example` to `.env` in this project folder and paste your values:
   ```env
   VITE_SUPABASE_URL=https://xxxxx.supabase.co
   VITE_SUPABASE_ANON_KEY=your_anon_key_here
   ```
2. *(Optional — uploads all your existing 13 local photos & letter immediately)* Run:
   ```bash
   npm run sync:supabase
   ```
   *(Even if you skip this command, the site automatically migrates your bundled photos into Supabase the very first time it loads!)*
3. Rebuild `dist/`:
   ```bash
   npm run build
   ```
4. Deploy to Netlify:
   - If using **Netlify Drop (`app.netlify.com/drop`)**: drag and drop the new `dist/` folder! *(Vite bakes `.env`'s `VITE_SUPABASE_*` public URL & key into `dist/` during `npm run build`.)*
   - If deploying via **GitHub → Netlify**: add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in **Netlify → Site configuration → Environment variables**, then trigger a deploy.
