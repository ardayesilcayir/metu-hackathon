import { signLaunchToken } from "../lms/verify";
import type { LaunchContext, LmsRole } from "../lms/types";
import type { DemoActivity } from "./store";
import type { DemoUser } from "./users";

/** Örnek LMS'nin sabit platform kimlikleri. */
export const DEMO_PLATFORM = "https://ornek-lms.local";
export const DEMO_DEPLOYMENT_ID = "dep-1";
export const DEMO_CONTEXT_ID = "ders-9a-turkce";

export function appUrl(): string {
  return (process.env.NEXT_PUBLIC_APP_URL?.trim() || "http://localhost:3000").replace(/\/$/, "");
}

/**
 * Kullanıcı + rol + etkinlik için imzalı başlatma adresi üretir (iframe src).
 * Belirteç 300 sn geçerli olduğundan istek anında, sunucu bileşeninde çağrılır.
 */
export async function buildLaunchUrl(
  user: DemoUser,
  role: LmsRole,
  activity: Pick<DemoActivity, "resource_link_id" | "title" | "body">,
  opts: { focusSession?: string } = {},
): Promise<string> {
  const ctx: LaunchContext = {
    platform: DEMO_PLATFORM,
    deployment_id: DEMO_DEPLOYMENT_ID,
    context_id: DEMO_CONTEXT_ID,
    resource_link_id: activity.resource_link_id,
    resource_title: activity.title,
    resource_body: activity.body,
    user_sub: user.sub,
    role,
    return_url: `${appUrl()}/api/demo-lms/outcome`,
    custom: { grade: "9" }, // 9-A sınıfı: ton ayarı için sınıf düzeyi
  };
  const token = await signLaunchToken(ctx);
  const params = new URLSearchParams({ token });
  if (opts.focusSession) params.set("session", opts.focusSession);
  return `/api/lms/launch?${params.toString()}`;
}
