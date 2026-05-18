// Placeholder for future Supabase integration.
//
// To activate:
// 1. npm install @supabase/supabase-js
// 2. Add to .env.local:
//    NEXT_PUBLIC_SUPABASE_URL=your-project-url
//    NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
// 3. Uncomment the lines below.

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

// import { createClient } from "@supabase/supabase-js";
// export const supabase = createClient(supabaseUrl, supabaseAnonKey);
