// docs/video altındaki .webm kayıtları H.264 MP4'e çevirir (Canva / medya oynatıcı uyumu). npm run video:mp4
import { execFileSync } from "node:child_process";
import { readdirSync, existsSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
const ffmpeg = createRequire(import.meta.url)("ffmpeg-static");
const dir = path.join(process.cwd(), "docs", "video");
for (const f of readdirSync(dir).filter((f) => f.endsWith(".webm"))) {
  const out = path.join(dir, f.replace(/\.webm$/, ".mp4"));
  if (existsSync(out)) continue;
  execFileSync(ffmpeg, ["-hide_banner", "-loglevel", "error", "-y", "-i", path.join(dir, f), "-c:v", "libx264", "-preset", "medium", "-crf", "20", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "-an", out], { stdio: "inherit" });
  console.log("→", out);
}
