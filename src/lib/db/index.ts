import { LocalRepo } from "./local";
import { SupabaseRepo } from "./supabase";
import type { Repo } from "./types";

export { DbError } from "./types";
export type { Repo } from "./types";

declare global {
  var __seviyeRepo: Repo | undefined;
}

export function dbProvider(): "supabase" | "local" {
  return process.env.SUPABASE_URL?.trim() && process.env.SUPABASE_SERVICE_ROLE_KEY?.trim() ? "supabase" : "local";
}

/** Supabase bilgileri varsa Supabase, yoksa yerel JSON dosyası. Dev modunda modül yeniden yüklense de tek örnek. */
export function getRepo(): Repo {
  if (globalThis.__seviyeRepo) return globalThis.__seviyeRepo;
  const repo: Repo =
    dbProvider() === "supabase"
      ? new SupabaseRepo(process.env.SUPABASE_URL!.trim(), process.env.SUPABASE_SERVICE_ROLE_KEY!.trim())
      : new LocalRepo();
  globalThis.__seviyeRepo = repo;
  return repo;
}
