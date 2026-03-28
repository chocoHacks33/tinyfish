const SUPABASE_URL_KEYS = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_URL"] as const;
const SUPABASE_SECRET_KEY_KEYS = [
  "SUPABASE_SECRET_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
] as const;

type EnvKey = (typeof SUPABASE_URL_KEYS)[number] | (typeof SUPABASE_SECRET_KEY_KEYS)[number];

function requireFirstEnv(
  env: NodeJS.ProcessEnv,
  keys: readonly EnvKey[],
  label: string,
): string {
  for (const key of keys) {
    const value = env[key];

    if (typeof value === "string" && value.trim().length > 0) {
      return value.trim();
    }
  }

  throw new Error(`Missing required environment variable: ${label}`);
}

export function requireSupabaseUrl(env: NodeJS.ProcessEnv = process.env): string {
  return requireFirstEnv(env, SUPABASE_URL_KEYS, "NEXT_PUBLIC_SUPABASE_URL or SUPABASE_URL");
}

export function requireSupabaseSecretKey(
  env: NodeJS.ProcessEnv = process.env,
): string {
  return requireFirstEnv(
    env,
    SUPABASE_SECRET_KEY_KEYS,
    "SUPABASE_SECRET_KEY or SUPABASE_SERVICE_ROLE_KEY",
  );
}
