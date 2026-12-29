/* =========================================================
   supabase-config.js — Alamat & kunci project Supabase.

   Publishable key AMAN ditaruh di frontend dan GitHub,
   karena akses data dibatasi aturan RLS (database/02_policies.sql).

   JANGAN PERNAH menaruh di sini:
   - secret key (sb_secret_...) / service_role key
   - password database
   ========================================================= */

const SUPABASE_URL = 'https://srumfefbswtjdbojiuba.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_cXAL-74-asxppcCHoPkipQ_RZTPvZzS';
