import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { requireSupabaseSecretKey, requireSupabaseUrl } from "./supabase-env";

export function createSupabaseAdminClient(
  env: NodeJS.ProcessEnv = process.env,
): SupabaseClient {
  return createClient(
    requireSupabaseUrl(env),
    requireSupabaseSecretKey(env),
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    },
  );
}

export type SupabaseAdminClient = ReturnType<typeof createSupabaseAdminClient>;
