import { NextResponse } from "next/server";
import { DbError } from "./db";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export function ok<T>(data: T, status = 200) {
  return NextResponse.json(data, { status });
}

export function fail(status: number, message: string) {
  return NextResponse.json({ error: message }, { status });
}

/** Route handler sarmalayıcı: hataları Türkçe, teknik olmayan mesajlara çevirir. */
export function handle(fn: (req: Request, ctx: { params: Promise<Record<string, string>> }) => Promise<Response>) {
  return async (req: Request, ctx: { params: Promise<Record<string, string>> }) => {
    try {
      return await fn(req, ctx);
    } catch (err) {
      if (err instanceof ApiError) return fail(err.status, err.message);
      if (err instanceof DbError) {
        console.error("[db]", err.message, err.cause);
        return fail(503, "Veriler şu anda kaydedilemiyor. Lütfen birkaç saniye sonra tekrar dene.");
      }
      console.error("[api]", err);
      return fail(500, "Beklenmeyen bir sorun oldu. Lütfen tekrar dene.");
    }
  };
}

export async function readJson<T>(req: Request): Promise<T> {
  try {
    return (await req.json()) as T;
  } catch {
    throw new ApiError(400, "Geçersiz istek gövdesi.");
  }
}

export function str(v: unknown, max = 20000): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}
